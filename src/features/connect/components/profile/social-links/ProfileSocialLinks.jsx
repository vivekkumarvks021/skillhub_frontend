import { useState } from "react";
import { Globe, ExternalLink, Pencil, Link2 } from "lucide-react";

import { FaGithub, FaLinkedin } from "react-icons/fa";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import EditSocialLinksDialog from "./EditSocialLinksDialog";

const socialLinksConfig = [
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: FaLinkedin,
  },
  {
    key: "github",
    label: "GitHub",
    icon: FaGithub,
  },
  {
    key: "portfolio",
    label: "Portfolio",
    icon: Globe,
  },
];

const isValidUrl = (value) => {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

export default function ProfileSocialLinks({
  socialLinks = {},
  editable = false,
}) {
  const [open, setOpen] = useState(false);

  const availableLinks = socialLinksConfig.filter(({ key }) =>
    isValidUrl(socialLinks?.[key]),
  );

  return (
    <>
      <Card>
        <CardContent className="space-y-4">
          {/* Section Header */}
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Social Links</h2>

            {editable && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Edit social links"
                aria-label="Edit social links"
                onClick={() => setOpen(true)}
              >
                <Pencil className="size-4" />
              </Button>
            )}
          </div>

          {/* Social Links */}
          {availableLinks.length === 0 ? (
            <div className="py-5 text-center">
              <Link2 className="mx-auto mb-3 size-9 text-muted-foreground" />

              <p className="text-sm text-muted-foreground">
                No social links added yet.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {availableLinks.map(({ key, label, icon: Icon }) => (
                <a
                  key={key}
                  href={socialLinks[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <Icon className="size-4" />

                  <span>{label}</span>

                  <ExternalLink className="size-3 text-muted-foreground" />
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Social Links Dialog */}
      {editable && open && (
        <EditSocialLinksDialog
          open={open}
          onOpenChange={setOpen}
          socialLinks={socialLinks}
        />
      )}
    </>
  );
}
