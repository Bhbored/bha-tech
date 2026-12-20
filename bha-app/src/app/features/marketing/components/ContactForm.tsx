import { contactAction } from "./contactAction";
import { AlertCircle, ArrowUpRight, ChevronDown, CheckCircle2, LoaderCircle } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { isContactApiConfigured } from "../api/contact";
import { services } from "../data/marketing";
import type { ContactFormData } from "../types/contact";

const serviceOptions = [
  ...services.map(({ inquiry, title }) => ({ value: inquiry, label: title })),
  { value: "Partnership", label: "Partnership" },
  { value: "Other", label: "Other" },
];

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

const empty = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  projectType: "",
  message: "",
  consent: false,
};

export function ContactForm() {
  const { state } = useLocation();
  const form = useRef<HTMLFormElement>(null);
  const [result, action, pending] = useActionState(contactAction, {});
  const [values, setValues] = useState(empty);
  const [edited, setEdited] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (serviceOptions.some(({ value }) => value === state?.inquiry)) {
      setValues((previous) => ({ ...previous, service: state.inquiry }));
      setEdited((previous) => new Set(previous).add("service"));
    }
  }, [state]);

  useEffect(() => {
    setEdited(new Set());
    if (result.received) setValues(empty);
    if (result.errors) {
      const first = Object.keys(result.errors)[0];
      const field = form.current?.elements.namedItem(first);
      if (field instanceof HTMLElement) field.focus();
    }
  }, [result]);

  function error(name: keyof ContactFormData) {
    return edited.has(name) ? undefined : result.errors?.[name]?.[0];
  }

  function field(name: keyof ContactFormData) {
    return {
      name,
      id: "contact-" + name,
      ...(name === "consent" ? { checked: values.consent } : { value: values[name] }),
      onChange(
        event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
      ) {
        const input = event.currentTarget;
        const value =
          input instanceof HTMLInputElement && input.type === "checkbox"
            ? input.checked
            : input.value;
        setValues((previous) => ({ ...previous, [name]: value }));
        setEdited((previous) => new Set(previous).add(name));
      },
      "aria-invalid": Boolean(error(name)),
      "aria-describedby": error(name) ? "error-" + name : undefined,
    };
  }

  return (
    <form ref={form} className="inquiry-form" noValidate action={action} aria-busy={pending}>
      <fieldset disabled={pending} className="form-grid">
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
            <FieldError id={`error-${name}`} message={error(name)} />
          </div>
        ))}
        <div>
          <label htmlFor="contact-service">
            Service interested in <span aria-hidden="true">*</span>
          </label>
          <div className="choice-field">
            <select required {...field("service")}>
              <option value="">Select a service</option>
              {serviceOptions.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown size={17} aria-hidden="true" />
          </div>
          <FieldError id="error-service" message={error("service")} />
        </div>
        <div>
          <label htmlFor="contact-projectType">
            Estimated project type <span aria-hidden="true">*</span>
          </label>
          <div className="choice-field">
            <select required {...field("projectType")}>
              <option value="">Select a project type</option>
              <option>New product or system</option>
              <option>Existing product improvement</option>
              <option>Integration or automation</option>
              <option>Ongoing support</option>
              <option>Not sure yet</option>
            </select>
            <ChevronDown size={17} aria-hidden="true" />
          </div>
          <FieldError id="error-projectType" message={error("projectType")} />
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
          <FieldError id="error-message" message={error("message")} />
        </div>
      </fieldset>
      <label className="form-consent">
        <input type="checkbox" disabled={pending} required {...field("consent")} />I agree that BHA
        Tech may use these details to respond to my inquiry.
      </label>
      <FieldError id="error-consent" message={error("consent")} />
      {!isContactApiConfigured() && !result.message && (
        <p className="form-status" role="status">
          <AlertCircle size={18} aria-hidden="true" />
          Online inquiry submission is temporarily unavailable. Please check back soon.
        </p>
      )}
      {result.received && !edited.size && (
        <p className="form-status text-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" /> Your message was received. We will get back
          to you soon.
        </p>
      )}
      {result.message && (
        <p className="form-status text-danger" role="alert">
          <AlertCircle size={18} aria-hidden="true" /> {result.message}
        </p>
      )}
      <button type="submit" className="button-primary" disabled={pending}>
        {pending ? (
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
