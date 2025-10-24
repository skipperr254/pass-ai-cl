import { supabase, uploadFile, deleteFile } from "@/lib/supabase";
import type { Material } from "@/types";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";
import Tesseract from "tesseract.js";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Set up PDF.js worker
// pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

/**
 * Extract text from a PDF file
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      fullText += pageText + "\n\n";
    }

    return fullText.trim();
  } catch (error) {
    console.error("Error extracting text from PDF:", error);
    throw new Error("Failed to extract text from PDF");
  }
}

/**
 * Extract text from a DOCX file
 */
export async function extractTextFromDOCX(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value.trim();
  } catch (error) {
    console.error("Error extracting text from DOCX:", error);
    throw new Error("Failed to extract text from DOCX");
  }
}

/**
 * Extract text from PPTX file (basic text extraction)
 */
export async function extractTextFromPPTX(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    // For PPTX, we'll use mammoth as a fallback
    // In production, you might want to use a dedicated PPTX library
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value.trim();
  } catch (error) {
    console.error("Error extracting text from PPTX:", error);
    throw new Error("Failed to extract text from PPTX");
  }
}

/**
 * Extract text from a TXT file
 */
export async function extractTextFromTXT(file: File): Promise<string> {
  try {
    const text = await file.text();
    return text.trim();
  } catch (error) {
    console.error("Error reading text file:", error);
    throw new Error("Failed to read text file");
  }
}

/**
 * Extract text from an image using OCR
 */
export async function extractTextFromImage(file: File): Promise<string> {
  try {
    const result = await Tesseract.recognize(file, "eng", {
      logger: (m) => console.log(m), // Optional: log progress
    });
    return result.data.text.trim();
  } catch (error) {
    console.error("Error performing OCR on image:", error);
    throw new Error("Failed to extract text from image");
  }
}

/**
 * Extract text from a file based on its type
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
    return extractTextFromPDF(file);
  } else if (
    fileType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    fileName.endsWith(".docx")
  ) {
    return extractTextFromDOCX(file);
  } else if (
    fileType ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
    fileName.endsWith(".pptx")
  ) {
    return extractTextFromPPTX(file);
  } else if (fileType === "text/plain" || fileName.endsWith(".txt")) {
    return extractTextFromTXT(file);
  } else if (fileType.startsWith("image/")) {
    return extractTextFromImage(file);
  } else {
    throw new Error(`Unsupported file type: ${fileType}`);
  }
}

/**
 * Upload a material file and create a database record
 */
export async function uploadMaterial(
  file: File,
  subjectId: string,
  userId: string,
  title?: string
): Promise<{ data: Material | null; error: Error | null }> {
  try {
    // 1. Extract text from the file
    const extractedText = await extractTextFromFile(file);

    if (!extractedText || extractedText.length < 10) {
      return {
        data: null,
        error: new Error(
          "Could not extract meaningful text from the file. Please check the file content."
        ),
      };
    }

    // 2. Upload file to Supabase Storage
    const fileExt = file.name.split(".").pop();
    const storagePath = `${userId}/${Date.now()}-${Math.random()
      .toString(36)
      .substring(7)}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await uploadFile(
      "materials",
      storagePath,
      file
    );

    if (uploadError || !uploadData) {
      return {
        data: null,
        error: new Error(`Failed to upload file: ${uploadError?.message}`),
      };
    }

    // Get public URL for the uploaded file
    const {
      data: { publicUrl },
    } = supabase.storage.from("materials").getPublicUrl(storagePath);

    // 3. Create database record
    const materialData = {
      subject_id: subjectId,
      user_id: userId,
      title: title || file.name.replace(/\.[^/.]+$/, ""), // Remove extension if no title provided
      file_name: file.name,
      file_url: publicUrl,
      file_type: file.type || "application/octet-stream",
      file_size: file.size,
      extracted_text: extractedText,
      word_count: extractedText.split(/\s+/).length,
      processing_status: "completed" as const,
    };

    const { data, error } = await supabase
      .from("materials")
      .insert(materialData)
      .select()
      .single();

    if (error) {
      // Clean up uploaded file if database insert fails
      await deleteFile("materials", storagePath);
      return {
        data: null,
        error: new Error(`Failed to save material: ${error.message}`),
      };
    }

    return { data: data as Material, error: null };
  } catch (error) {
    console.error("Error uploading material:", error);
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error("An unexpected error occurred"),
    };
  }
}

/**
 * Fetch all materials for a user, optionally filtered by subject
 */
export async function fetchMaterials(
  userId: string,
  subjectId?: string
): Promise<{ data: Material[] | null; error: Error | null }> {
  try {
    let query = supabase
      .from("materials")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (subjectId) {
      query = query.eq("subject_id", subjectId);
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as Material[], error: null };
  } catch (error) {
    console.error("Error fetching materials:", error);
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error("Failed to fetch materials"),
    };
  }
}

/**
 * Fetch a single material by ID
 */
export async function fetchMaterialById(
  materialId: string
): Promise<{ data: Material | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from("materials")
      .select("*")
      .eq("id", materialId)
      .single();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as Material, error: null };
  } catch (error) {
    console.error("Error fetching material:", error);
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error("Failed to fetch material"),
    };
  }
}

/**
 * Delete a material and its associated file
 */
export async function deleteMaterial(
  materialId: string
): Promise<{ error: Error | null }> {
  try {
    // 1. Get the material to find the file URL
    const { data: material, error: fetchError } = await fetchMaterialById(
      materialId
    );

    if (fetchError || !material) {
      return {
        error: new Error("Material not found"),
      };
    }

    // 2. Delete from database first
    const { error: dbError } = await supabase
      .from("materials")
      .delete()
      .eq("id", materialId);

    if (dbError) {
      return {
        error: new Error(`Failed to delete material: ${dbError.message}`),
      };
    }

    // 3. Delete the file from storage
    // Extract the file path from the URL
    if (material.file_url) {
      const urlParts = material.file_url.split("/materials/");
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await deleteFile("materials", filePath);
      }
    }

    return { error: null };
  } catch (error) {
    console.error("Error deleting material:", error);
    return {
      error:
        error instanceof Error ? error : new Error("Failed to delete material"),
    };
  }
}

/**
 * Update material metadata
 */
export async function updateMaterial(
  materialId: string,
  updates: { title?: string; extracted_text?: string }
): Promise<{ data: Material | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from("materials")
      .update(updates)
      .eq("id", materialId)
      .select()
      .single();

    if (error) {
      return {
        data: null,
        error: new Error(`Failed to update material: ${error.message}`),
      };
    }

    return { data: data as Material, error: null };
  } catch (error) {
    console.error("Error updating material:", error);
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error("Failed to update material"),
    };
  }
}
