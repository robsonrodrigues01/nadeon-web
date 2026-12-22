import { HONEYPOT_NAME } from "@/lib/forms/honeypot";

/**
 * A field only robots fill. `hidden` takes it off the screen, the tab order and
 * the accessibility tree; the label is for a browser that ignores that. The data
 * attributes tell 1Password, LastPass, Bitwarden and Dashlane to skip it.
 */
export function HoneypotField() {
  return (
    <div hidden>
      <label>
        Leave this field blank
        <input
          type="text"
          name={HONEYPOT_NAME}
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore=""
          data-lpignore="true"
          data-bwignore=""
          data-form-type="other"
        />
      </label>
    </div>
  );
}
