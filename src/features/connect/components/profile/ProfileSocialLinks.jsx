// import { Github, Linkedin, Globe, ExternalLink } from "lucide-react";
import { Globe, ExternalLink } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Card, CardContent } from "@/components/ui/card";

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

const ProfileSocialLinks = ({ socialLinks = {} }) => {
  const availableLinks = socialLinksConfig.filter(({ key }) =>
    isValidUrl(socialLinks?.[key]),
  );

  return (
    <Card>
      <CardContent className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Social Links</h2>

        {availableLinks.length === 0 ? (
          <p className="text-sm text-slate-500">No social links added yet.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {availableLinks.map(({ key, label, icon: Icon }) => (
              <a
                key={key}
                href={socialLinks[key]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                <Icon className="size-4" />

                <span>{label}</span>

                <ExternalLink className="size-3 text-slate-400" />
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfileSocialLinks;
