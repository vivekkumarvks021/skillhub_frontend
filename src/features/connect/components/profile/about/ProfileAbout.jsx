import { useState } from "react";
import { Pencil, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import EditAboutDialog from "./EditAboutDialog";

export default function ProfileAbout({ about = "", editable = false }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card>
        <CardContent className="space-y-4">
          {/* Section Header */}
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">About</h2>

            {editable && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Edit about"
                aria-label="Edit about"
                onClick={() => setOpen(true)}
              >
                <Pencil className="size-4" />
              </Button>
            )}
          </div>

          {/* About Content */}
          {about?.trim() ? (
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
              {about}
            </p>
          ) : (
            <div className="py-5 text-center">
              <FileText className="mx-auto mb-3 size-9 text-muted-foreground" />

              <p className="text-sm text-muted-foreground">
                No introduction added yet.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit About Dialog */}
      {editable && open && (
        <EditAboutDialog open={open} onOpenChange={setOpen} about={about} />
      )}
    </>
  );
}
