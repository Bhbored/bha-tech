import { LegalPage } from "./LegalPage";

const sections = [
  ["Who operates this site", "BHA Tech is a software studio based in Lebanon. This draft covers its public website and inquiries sent through the contact channels listed here. It describes the public site separately from the internal finance portal and from linked products and platforms. BHA Tech’s formal legal identity and controller details are pending confirmation."],
  ["What information is collected", "If you email or message BHA Tech, the conversation may include your name, sender address or profile details, your message, and any files or other information you choose to share.", "Visiting the site sends ordinary connection and request information, such as your IP address and the page requested, to the infrastructure serving it. The live logging settings and retention arrangements are pending confirmation."],
  ["How inquiry information is used", "BHA Tech uses the information you provide to understand your inquiry, respond, and discuss possible next steps. Share only what is necessary to describe your request. Please keep passwords, payment details, sensitive personal information, and confidential third-party material out of an initial inquiry."],
  ["Online inquiry form", "The form asks for your full name, email address, service of interest, project type, and a project message. Phone number and company name are optional. The form also requires you to confirm that BHA Tech may use the details to respond. Without the required fields and confirmation, a configured form cannot send an inquiry.", "Online submission is currently unavailable. The form keeps edits in the open page and does not send them in this state. Email and WhatsApp are available instead. If online delivery is enabled later, the form will send the entered details and confirmation to the configured endpoint after validation. The operator, recipients, and storage arrangements for that route need confirmation before it is enabled."],
  ["Cookies and browser storage", "The public site uses local storage to remember an explicitly selected dark or light theme under bha-theme. You can clear the preference in your browser. The public frontend reviewed for this draft does not set a cookie or use session storage. Signing in to the separate finance portal sets a session cookie. A browser with an active portal session may also send that cookie when visiting public pages on the same host."],
  ["Analytics", "The public website code reviewed for this draft contains no analytics tags, advertising pixels, or tracking scripts. Any analytics or traffic measurement configured at the hosting or network level remains to be confirmed."],
  ["External services and recipients", "Email and WhatsApp use the services involved in delivering your message. LinkedIn and the Shabakat product website are external destinations. Their own terms and privacy notices apply when you use them. The public site uses links to these services and serves its fonts and artwork with the site. Live hosting providers, infrastructure locations, and any additional recipients or transfers are pending confirmation."],
  ["Retention", "This draft sets no retention period. BHA Tech must confirm how long it keeps inquiry correspondence and any operational logs, what happens to copies and backups, and whether any legal obligations affect retention. The theme preference stays in your browser until changed or cleared."],
  ["Security", "The repository configures web security headers in its Express server. Live transport, access to inquiry messages, and safeguards for stored information require confirmation. Use an agreed secure channel if a discussion later requires sensitive material."],
  ["Your rights", "Where Lebanese Law No. 81/2018 applies, you may be able to ask whether your personal data is processed and request a copy. You may also be able to request correction, completion, updating, or erasure in circumstances specified by the law, and to object on legitimate grounds subject to applicable exceptions. You can use the contact details below to raise a request. The request-handling process and statutory timing are pending legal review."],
  ["Changes to this policy", "This draft will be reviewed before publication. When processing changes, the policy should be updated to explain the change and, where required, how it will be communicated. An effective date will be added after approval."],
] as const;

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="How the BHA Tech public website handles information when you browse the site or get in touch."
      sections={sections}
      contactPrompt="For privacy questions or requests about your personal data, contact BHA Tech."
    />
  );
}
