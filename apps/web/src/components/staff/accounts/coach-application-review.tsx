import { coachingModes, type CoachApplicationDetails } from "@/lib/staff/coach-application";
import { approveCoach } from "@/lib/staff/actions/accounts";
import { Button } from "@ui";

const number = new Intl.NumberFormat("fa-IR");

export function CoachApplicationReview({ id, phone, details }: { id: string; phone: string; details: CoachApplicationDetails | null }) {
  if (!details) return <p className="text-sm text-muted-foreground">در انتظار تکمیل اطلاعات مربی‌گری</p>;

  const fields = [
    ["شهر", details.city],
    ["شیوهٔ مربی‌گری", coachingModes[details.coachingMode]],
    ["سابقهٔ مربی‌گری", `${number.format(details.experienceYears)} سال`],
    ["تخصص", details.specialty],
    ["سوابق کاری", details.bio],
    ["مدرک مربی‌گری", details.certificate ?? "ثبت نشده"],
  ];

  return (
    <details className="min-w-40">
      <summary className="cursor-pointer text-primary-text">بررسی درخواست</summary>
      <dl className="my-4 grid max-w-sm gap-2 whitespace-normal text-sm">
        {fields.map(([label, value]) => (
          <div className="grid gap-1" key={label}>
            <dt className="font-bold">{label}</dt>
            <dd className="break-words [overflow-wrap:anywhere]" dir="auto">{value}</dd>
          </div>
        ))}
      </dl>
      <form action={approveCoach}>
        <input type="hidden" name="id" value={id} />
        <Button type="submit" variant="outline" aria-label={`تأیید درخواست ${phone}`}>تأیید درخواست</Button>
      </form>
    </details>
  );
}
