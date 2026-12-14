import { useState } from "react";
import { Building2, Plus, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import ExperienceFormDialog from "./ExperienceFormDialog";
import DeleteExperienceDialog from "./DeleteExperienceDialog";

import { formatProfileDate } from "@/features/connect/utils/formatProfileDate";

export default function ProfileExperience({
  experience = [],
  editable = false,
}) {
  const [formOpen, setFormOpen] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);

  const [selectedExperience, setSelectedExperience] = useState(null);

  // Add Experience
  const handleAddExperience = () => {
    setSelectedExperience(null);
    setFormOpen(true);
  };

  // Edit Experience
  const handleEditExperience = (item) => {
    setSelectedExperience(item);
    setFormOpen(true);
  };

  // Delete Experience
  const handleDeleteExperience = (item) => {
    setSelectedExperience(item);
    setDeleteOpen(true);
  };

  const handleFormOpenChange = (nextOpen) => {
    setFormOpen(nextOpen);

    if (!nextOpen) {
      setSelectedExperience(null);
    }
  };

  const handleDeleteOpenChange = (nextOpen) => {
    setDeleteOpen(nextOpen);

    if (!nextOpen) {
      setSelectedExperience(null);
    }
  };

  return (
    <>
      <Card>
        <CardContent className="space-y-4">
          {/* Section Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Experience</h2>

            {editable && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddExperience}
              >
                <Plus className="size-4" />
                Add Experience
              </Button>
            )}
          </div>

          {/* Experience Empty State */}
          {experience.length === 0 ? (
            <div className="py-5 text-center">
              <Building2 className="mx-auto mb-3 size-9 text-muted-foreground" />

              <p className="text-sm text-muted-foreground">
                No work experience added yet.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {experience.map((item) => (
                <div
                  key={item._id ?? item.id}
                  className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                >
                  {/* Company Icon */}
                  <div className="shrink-0 rounded-lg bg-slate-100 p-3">
                    <Building2 className="size-6 text-slate-600" />
                  </div>

                  {/* Experience Information */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="break-words font-semibold">
                      {item.designation}
                    </h3>

                    <p className="text-sm capitalize text-slate-700">
                      {item.companyName}
                      {" · "}
                      {item.employmentType}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatProfileDate(item.startDate)}
                      {" – "}
                      {item.isCurrentlyWorking
                        ? "Present"
                        : formatProfileDate(item.endDate) || "Not specified"}
                    </p>

                    {item.location && (
                      <p className="text-xs text-muted-foreground">
                        {item.location}
                      </p>
                    )}

                    {item.description && (
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Experience Actions */}
                  {editable && (
                    <div className="flex shrink-0 items-center gap-1">
                      {/* Edit Button */}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        title="Edit experience"
                        aria-label={`Edit experience at ${item.companyName}`}
                        onClick={() => handleEditExperience(item)}
                      >
                        <Pencil className="size-4" />
                      </Button>

                      {/* Delete Button */}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        title="Delete experience"
                        aria-label={`Delete experience at ${item.companyName}`}
                        className="text-red-500 hover:bg-red-50 hover:text-red-600"
                        onClick={() => handleDeleteExperience(item)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {editable && (
        <>
          {/* Add / Edit Experience Dialog */}
          <ExperienceFormDialog
            open={formOpen}
            onOpenChange={handleFormOpenChange}
            experience={selectedExperience}
          />

          {/* Delete Experience Dialog */}
          <DeleteExperienceDialog
            open={deleteOpen}
            onOpenChange={handleDeleteOpenChange}
            experience={selectedExperience}
          />
        </>
      )}
    </>
  );
}
