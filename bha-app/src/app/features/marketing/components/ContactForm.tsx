import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowUpRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { isContactApiConfigured, submitContactForm } from "../api/contact";
import { services } from "../data/marketing";
import { contactSchema, type ContactFormData } from "../types/contact";

const serviceOptions = [...services.map((service) => service.inquiry), "Partnership", "Other"];

const fields = [
  { name: "fullName", label: "Full name", type: "text", autoComplete: "name", required: true },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", required: true },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", required: false },
  {
    name: "company",
    label: "Company name",
    type: "text",
    autoComplete: "organization",
    required: false,
  },
] as const;

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="field-error" role="alert">
      {message}
    </p>
  ) : null;
}

export function ContactForm() {
  const { state } = useLocation();
  const apiConfigured = isContactApiConfigured();
  const [received, setReceived] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      company: "",
      service: "",
      projectType: "",
      message: "",
      consent: false,
    },
  });

  useEffect(() => {
    if (serviceOptions.includes(state?.inquiry)) {
      setValue("service", state.inquiry, { shouldValidate: true });
    }
  }, [state, setValue]);

  const onSubmit = async (data: ContactFormData) => {
    if (!apiConfigured) return;
    clearErrors("root");
    setReceived(false);
    try {
      await submitContactForm(data);
      reset();
      setReceived(true);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We could not submit your inquiry. Please try again.";
      setError("root", { message });
    }
  };

  function field(name: keyof ContactFormData) {
    return {
      ...register(name),
      id: `contact-${name}`,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `error-${name}` : undefined,
    };
  }

  return (
    <form className="inquiry-form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="form-grid">
        {fields.map(({ name, label, type, autoComplete, required }) => (
          <div key={name}>
            <label htmlFor={`contact-${name}`}>
              {label}
              {required ? <span aria-hidden="true"> *</span> : null}
            </label>
            <input
              type={type}
              autoComplete={autoComplete}
              spellCheck={type === "email" ? false : undefined}
              required={required}
              {...field(name)}
            />
            <FieldError id={`error-${name}`} message={errors[name]?.message} />
          </div>
        ))}
        <div>
          <label htmlFor="contact-service">
            Service interested in <span aria-hidden="true">*</span>
          </label>
          <select required {...field("service")}>
            <option value="">Select a service</option>
            {serviceOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <FieldError id="error-service" message={errors.service?.message} />
        </div>
        <div>
          <label htmlFor="contact-projectType">
            Estimated project type <span aria-hidden="true">*</span>
          </label>
          <select required {...field("projectType")}>
            <option value="">Select a project type</option>
            <option>New product or system</option>
            <option>Existing product improvement</option>
            <option>Integration or automation</option>
            <option>Ongoing support</option>
            <option>Not sure yet</option>
          </select>
          <FieldError id="error-projectType" message={errors.projectType?.message} />
        </div>
        <div className="form-message">
          <label htmlFor="contact-message">
            Message <span aria-hidden="true">*</span>
          </label>
          <textarea
            rows={4}
            required
            placeholder="We need a faster way to track orders…"
            {...field("message")}
          />
          <FieldError id="error-message" message={errors.message?.message} />
        </div>
      </div>
      <label className="form-consent">
        <input type="checkbox" required {...field("consent")} />I agree that BHA Tech may use these
        details to respond to my inquiry.
      </label>
      <FieldError id="error-consent" message={errors.consent?.message} />
      {!apiConfigured && (
        <p className="form-status" role="status">
          <AlertCircle size={18} aria-hidden="true" />
          Online inquiry submission is temporarily unavailable. Please check back soon.
        </p>
      )}
      {received && (
        <p className="form-status text-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" /> Your message was received. We will get back
          to you soon.
        </p>
      )}
      {errors.root && (
        <p className="form-status text-danger" role="alert">
          <AlertCircle size={18} aria-hidden="true" /> {errors.root.message}
        </p>
      )}
      <button type="submit" className="button-primary" disabled={!apiConfigured || isSubmitting}>
        {isSubmitting ? (
          <>
            <LoaderCircle aria-hidden="true" className="animate-spin" size={18} /> Sending…
          </>
        ) : (
          <>
            Send Inquiry <ArrowUpRight size={19} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
