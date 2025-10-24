import { supabase } from "@/lib/supabase";
import type { Subject, SubjectForm } from "@/types";

/**
 * Fetch all subjects for the current user
 */
export async function fetchSubjects(): Promise<{
  data: Subject[] | null;
  error: Error | null;
}> {
  try {
    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching subjects:", error);
    return { data: null, error: error as Error };
  }
}

/**
 * Fetch a single subject by ID
 */
export async function fetchSubjectById(
  id: string
): Promise<{ data: Subject | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching subject:", error);
    return { data: null, error: error as Error };
  }
}

/**
 * Create a new subject
 */
export async function createSubject(
  formData: SubjectForm
): Promise<{ data: Subject | null; error: Error | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("User not authenticated");

    const { data, error } = await supabase
      .from("subjects")
      .insert({
        user_id: user.id,
        title: formData.title,
        description: formData.description || null,
        color: formData.color,
        icon: formData.icon || null,
        exam_board: formData.exam_board || null,
        teacher_notes: formData.teacher_notes || null,
      })
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error creating subject:", error);
    return { data: null, error: error as Error };
  }
}

/**
 * Update an existing subject
 */
export async function updateSubject(
  id: string,
  formData: Partial<SubjectForm>
): Promise<{ data: Subject | null; error: Error | null }> {
  try {
    const updates: Partial<Subject> = {};

    if (formData.title !== undefined) updates.title = formData.title;
    if (formData.description !== undefined)
      updates.description = formData.description || null;
    if (formData.color !== undefined) updates.color = formData.color;
    if (formData.icon !== undefined) updates.icon = formData.icon || null;
    if (formData.exam_board !== undefined)
      updates.exam_board = formData.exam_board || null;
    if (formData.teacher_notes !== undefined)
      updates.teacher_notes = formData.teacher_notes || null;

    const { data, error } = await supabase
      .from("subjects")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error updating subject:", error);
    return { data: null, error: error as Error };
  }
}

/**
 * Delete a subject
 */
export async function deleteSubject(
  id: string
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase.from("subjects").delete().eq("id", id);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error("Error deleting subject:", error);
    return { error: error as Error };
  }
}

/**
 * Fetch subjects with their garden state
 */
export async function fetchSubjectsWithGarden() {
  try {
    const { data: subjects, error: subjectsError } = await supabase
      .from("subjects")
      .select("*")
      .order("created_at", { ascending: false });

    if (subjectsError) throw subjectsError;

    // Fetch gardens for all subjects
    const { data: gardens, error: gardensError } = await supabase
      .from("study_gardens")
      .select("*");

    if (gardensError) throw gardensError;

    // Merge subjects with their gardens
    const subjectsWithGarden = subjects?.map((subject) => ({
      ...subject,
      garden: gardens?.find((g) => g.subject_id === subject.id) || null,
    }));

    return { data: subjectsWithGarden, error: null };
  } catch (error) {
    console.error("Error fetching subjects with garden:", error);
    return { data: null, error: error as Error };
  }
}
