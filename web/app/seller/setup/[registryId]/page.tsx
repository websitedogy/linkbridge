"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, use, useState } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { useSession } from "@/features/auth/use-session";
import { marketplace } from "@/features/marketplace/api";
import type {
  Category,
  CompanySetupField,
  Industry,
} from "@/lib/types/marketplace";

const businessTypes: Record<string, string> = {
  asset_sale: "Asset sale",
  share_sale: "Share sale",
  franchise: "Franchise",
  partnership_interest: "Partnership interest",
  other: "Other",
};

export default function CompanySetupPage({
  params,
}: {
  params: Promise<{ registryId: string }>;
}) {
  const { registryId } = use(params);
  const session = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [files, setFiles] = useState<Record<string, File | File[]>>({});
  const form = useQuery({
    queryKey: ["company-setup-form", registryId],
    queryFn: ({ signal }) => marketplace.companySetupForm(registryId, signal),
    enabled: Boolean(session.data),
  });
  const industries = useQuery({
    queryKey: ["industries"],
    queryFn: marketplace.industries,
  });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: marketplace.categories,
  });
  const submit = useMutation({
    mutationFn: () => {
      if (!form.data) throw new Error("The setup form is not ready.");
      const body = new FormData();
      body.set("form_id", form.data.id);
      body.set("answers", JSON.stringify(answers));
      for (const [key, value] of Object.entries(files)) {
        if (Array.isArray(value)) {
          value.forEach((file) => body.append(`files[${key}][]`, file));
        } else {
          body.set(`files[${key}]`, value);
        }
      }
      return marketplace.submitCompanySetup(registryId, body);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["registry-submissions"],
      });
      router.push("/sale");
    },
  });

  if (session.isLoading) return <p>Loading your account…</p>;
  if (!session.data) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-[#E7EBF1] bg-white p-6 text-center">
        <h1 className="text-2xl font-semibold">Set up your listing</h1>
        <p className="mt-2 text-sm text-[#536174]">Sign in to continue.</p>
        <Link
          href="/login"
          className="mt-5 inline-flex rounded-lg bg-[#0B4FA8] px-4 py-2 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </section>
    );
  }

  if (form.isLoading) return <p>Loading setup form…</p>;
  if (form.isError || !form.data) return <ErrorBanner error={form.error} />;

  const industryRows = industries.data ?? [];
  const categoryRows = categories.data ?? [];

  function setAnswer(key: string, value: unknown) {
    setAnswers((current) => ({
      ...current,
      [key]: value,
      ...(key === "industry_id" ? { category_id: "" } : {}),
    }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit.mutate();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-[#E7EBF1] bg-white p-5 sm:p-7"
    >
      <div>
        <h1 className="text-2xl font-semibold">{form.data.title}</h1>
        <p className="mt-2 text-sm text-[#536174]">
          {form.data.description ||
            "Complete the requested details. Your listing goes live only after admin review."}
        </p>
      </div>
      {form.data.fields.map((field, index) => (
        <SetupField
          key={field.key}
          field={field}
          value={answers[field.key]}
          file={files[field.key]}
          industries={industryRows}
          categories={categoryRows}
          selectedIndustry={String(answers.industry_id ?? "")}
          onAnswer={(value) => setAnswer(field.key, value)}
          onFile={(value) =>
            setFiles((current) => ({ ...current, [field.key]: value }))
          }
          sectionHeading={
            field.section && field.section !== form.data.fields[index - 1]?.section
              ? field.section
              : null
          }
        />
      ))}
      <ErrorBanner
        error={industries.error ?? categories.error ?? submit.error}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={
            submit.isPending ||
            industries.isLoading ||
            categories.isLoading ||
            industries.isError ||
            categories.isError
          }
          className="rounded-lg bg-[#0B4FA8] px-5 py-3 font-semibold text-white disabled:opacity-60"
        >
          {submit.isPending ? "Submitting…" : "Submit for admin review"}
        </button>
        <Link
          href="/sale"
          className="rounded-lg border border-[#D5DCE7] px-5 py-3 font-semibold text-[#26364B]"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

function SetupField({
  field,
  value,
  file,
  industries,
  categories,
  selectedIndustry,
  onAnswer,
  onFile,
  sectionHeading,
}: {
  field: CompanySetupField;
  value: unknown;
  file: File | File[] | undefined;
  industries: Industry[];
  categories: Category[];
  selectedIndustry: string;
  onAnswer: (value: unknown) => void;
  onFile: (value: File | File[]) => void;
  sectionHeading: string | null;
}) {
  const inputClass = "mt-1 w-full rounded-md border border-zinc-300 px-3 py-2";
  const required = field.required;
  const options =
    field.type === "business_type" ? businessTypes : field.options;

  if (
    field.type === "image" ||
    field.type === "images" ||
    field.type === "file" ||
    field.type === "files"
  ) {
    const isDocument = field.type === "file" || field.type === "files";
    const multiple = field.type === "images" || field.type === "files";
    return (
      <div>
        {sectionHeading ? (
          <h2 className="mb-2 mt-3 text-lg font-semibold">{sectionHeading}</h2>
        ) : null}
        <label className="block text-sm">
          {field.label}
          {required ? " *" : ""}
          <input
            className={inputClass}
            type="file"
            accept={
              isDocument
                ? ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.csv,.txt"
                : "image/jpeg,image/png,image/webp"
            }
            multiple={multiple}
            required={required}
            onChange={(event) => {
              const selected = Array.from(event.target.files ?? []);
              if (!multiple) {
                if (selected[0]) onFile(selected[0]);
              } else {
                onFile(selected.slice(0, 10));
              }
            }}
          />
          {file ? (
            <span className="mt-1 block text-xs text-[#536174]">
              {Array.isArray(file)
                ? file.map((item) => item.name).join(", ")
                : file.name}
            </span>
          ) : null}
        </label>
      </div>
    );
  }

  if (
    field.type === "industry" ||
    field.type === "category" ||
    field.type === "business_type" ||
    field.type === "select"
  ) {
    const choices =
      field.type === "industry"
        ? Object.fromEntries(industries.map((item) => [item.id, item.name]))
        : field.type === "category"
          ? Object.fromEntries(
              categories
                .filter(
                  (item) =>
                    !selectedIndustry || item.industry_id === selectedIndustry,
                )
                .map((item) => [item.id, item.name]),
            )
          : options;
    return (
      <div>
        {sectionHeading ? (
          <h2 className="mb-2 mt-3 text-lg font-semibold">{sectionHeading}</h2>
        ) : null}
        <label className="block text-sm">
          {field.label}
          {required ? " *" : ""}
          <select
            className={inputClass}
            value={String(value ?? "")}
            required={required}
            onChange={(event) => onAnswer(event.target.value)}
          >
            <option value="">Select an option</option>
            {Object.entries(choices).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
    );
  }

  if (field.type === "radio" || field.type === "checkboxes") {
    const selected = Array.isArray(value) ? value.map(String) : [];
    return (
      <div>
        {sectionHeading ? (
          <h2 className="mb-2 mt-3 text-lg font-semibold">{sectionHeading}</h2>
        ) : null}
        <fieldset className="space-y-2 text-sm">
          <legend className="font-medium">
            {field.label}
            {required ? " *" : ""}
          </legend>
          {Object.entries(options).map(([key, label], index) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type={field.type === "radio" ? "radio" : "checkbox"}
                name={field.key}
                value={key}
                checked={
                  field.type === "radio"
                    ? value === key
                    : selected.includes(key)
                }
                required={required && field.type === "radio" && index === 0}
                onChange={(event) => {
                  if (field.type === "radio") onAnswer(key);
                  else
                    onAnswer(
                      event.target.checked
                        ? [...selected, key]
                        : selected.filter((item) => item !== key),
                    );
                }}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
    );
  }

  const common = {
    className: inputClass,
    required,
    value: String(value ?? ""),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onAnswer(
        field.type === "number"
          ? event.target.value === ""
            ? ""
            : Number(event.target.value)
          : event.target.value,
      ),
  };
  return (
    <div>
      {sectionHeading ? (
        <h2 className="mb-2 mt-3 text-lg font-semibold">{sectionHeading}</h2>
      ) : null}
      <label className="block text-sm">
        {field.label}
        {required ? " *" : ""}
        {field.type === "textarea" ? (
          <textarea {...common} rows={4} />
        ) : (
          <input
            {...common}
            type={
              ["number", "email", "url", "date"].includes(field.type)
                ? field.type
                : "text"
            }
            min={field.type === "number" ? 0 : undefined}
            max={
              field.key === "ownership_percentage" ? 100 : undefined
            }
            step={field.key === "number_of_partners" ? 1 : undefined}
          />
        )}
      </label>
    </div>
  );
}
