import { useContext, useEffect, useState } from "react";
import { doc, getDocFromServer, setDoc } from "firebase/firestore";
import { db } from "../firebase_config";
import { AuthContext } from "../context/AuthContext";
import { ProgressContext } from "../context/ProgressContext";
import { fieldClass, labelClass, formErrorClass, submitButtonClass, formLinkClass } from "../styles/form";
import { ediFields } from "../utils/edi";

export default function EdiForm({ profile = false }) {
  const { user } = useContext(AuthContext);
  return user && <Responses key={user.uid} uid={user.uid} profile={profile} />;
}

function Responses({ uid, profile }) {
  const { refreshCertificates, certificateStatus } = useContext(ProgressContext);
  const [answers, setAnswers] = useState(profile ? null : {});
  const [status, setStatus] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    getDocFromServer(doc(db, "edi", uid))
      .then(snapshot => {
        if (active) setAnswers(snapshot.data() ?? {});
      })
      .catch(() => {
        if (active) setStatus("loadError");
      });
    return () => { active = false; };
  }, [uid, profile, attempt]);

  async function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.postcode = values.postcode.trim();
    if (!values.postcode) delete values.postcode;
    setStatus("saving");
    try {
      // Replace the response so clearing the optional postcode removes it.
      await setDoc(doc(db, "edi", uid), values);
      setStatus("saved");
      refreshCertificates();
    } catch {
      setStatus("saveError");
    }
  }

  if (status === "loadError" || (!profile && certificateStatus === "error")) {
    return <p role="alert" className={formErrorClass}>Unable to load your details or issue your certificate.{" "}
      <button className={formLinkClass} onClick={() => {
        setStatus("");
        if (profile) setAttempt(n => n + 1);
        else refreshCertificates();
      }}>Try again</button>
    </p>;
  }
  if (!answers || (!profile && certificateStatus !== "missing")) {
    return <p role="status">Loading your details…</p>;
  }

  const input = `${fieldClass} block font-normal`;
  return (
    <form onSubmit={save} onChange={() => setStatus("")}
      className="w-full max-w-3xl space-y-4 border border-uol-stone bg-white p-5 text-uol-ink sm:p-8 print:hidden">
      <div className="mb-6 space-y-3 text-sm leading-relaxed text-uol-charcoal">
        <h2 className="text-2xl font-bold leading-tight text-uol-blue">Equality, diversity and inclusion</h2>
        <p>We collect this information for reporting to our funders. Your answers are linked to your account and stored separately from training progress.</p>
        <p>Before we issue your first certificate, choose a response for each question. You can select “Prefer not to say” for any or all questions and update your answers in My profile.</p>
      </div>
      {ediFields.map(([key, label, options]) => (
        <label key={key} className={`block ${labelClass}`}>{label}
          <select name={key} required defaultValue={answers[key] ?? ""} className={input}>
            <option value="">Choose an answer</option>
            {options.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>
      ))}
      <label className={`block ${labelClass}`}>Postcode (optional)
        <input name="postcode" autoComplete="postal-code" maxLength={16} defaultValue={answers.postcode ?? ""} className={input} />
      </label>
      <button disabled={status === "saving"} className={`mt-2 w-full sm:w-auto ${submitButtonClass} disabled:opacity-60`}>
        {status === "saving" ? "Saving…" : profile ? "Save answers" : "Save and continue"}
      </button>
      {status === "saved" && <p role="status" className="text-sm font-semibold text-uol-dark-green">Answers saved.</p>}
      {status === "saveError" && <p role="alert" className={formErrorClass}>Unable to save your answers. Please try again.</p>}
    </form>
  );
}
