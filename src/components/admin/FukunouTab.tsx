import { Card } from "@/components/ui/Card";
import { complementaryRole } from "@/data/admin/fukunouRelation";

export function FukunouTab() {
  return (
    <div className="space-y-6">
      <Card>
        <h3 className="font-bold text-ink">{complementaryRole.headline}</h3>
        <p className="mt-2 text-sm text-ink">{complementaryRole.description}</p>
      </Card>
    </div>
  );
}
