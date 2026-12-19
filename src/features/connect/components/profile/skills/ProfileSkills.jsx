import { useState } from "react";
import { Pencil, CodeXml } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import ManageSkillsDialog from "./ManageSkillsDialog";

export default function ProfileSkills({ skills = [], editable = false }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card>
        <CardContent className="space-y-4">
          {/* Section Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Skills</h2>

            {editable && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setOpen(true)}
              >
                <Pencil className="size-4" />
                Manage Skills
              </Button>
            )}
          </div>

          {/* Skills */}
          {skills.length === 0 ? (
            <div className="py-5 text-center">
              <CodeXml className="mx-auto mb-3 size-9 text-muted-foreground" />

              <p className="text-sm text-muted-foreground">
                No skills added yet.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="max-w-full break-all rounded-full border bg-muted/50 px-3 py-1.5 text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manage Skills Dialog */}
      {editable && open && (
        <ManageSkillsDialog
          open={open}
          onOpenChange={setOpen}
          skills={skills}
        />
      )}
    </>
  );
}
