import { isContactApiConfigured, submitContactForm } from "../api/contact";
import { contactSchema, type ContactFormData } from "../types/contact";

type FieldErrors = Partial<Record<keyof ContactFormData, string[]>>;
export type ContactState = {
  errors?: FieldErrors;
  message?: string;
  received?: boolean;
};

export async function contactAction(
  _previous: ContactState,
  form: FormData,
): Promise<ContactState> {
  const result = contactSchema.safeParse({
    ...Object.fromEntries(form),
    consent: form.has("consent"),
  });
  if (!result.success) return { errors: result.error.flatten().fieldErrors };
  if (!isContactApiConfigured()) {
    return {
      message: "Online inquiry submission is temporarily unavailable. Please try again later.",
    };
  }
  try {
    await submitContactForm(result.data);
    return { received: true };
  } catch (error) {
    return {
      message:
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "We could not reach the server. Check your connection and try again.",
    };
  }
}
