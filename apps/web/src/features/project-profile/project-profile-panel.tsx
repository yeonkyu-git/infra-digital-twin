import React from "react";
import type { ProjectProfile } from "@infra/domain";

export const defaultProjectProfile: ProjectProfile = {
  environmentType: "production",
  availability: "high",
  drRequirement: "required",
  backupExpectation: "hourly",
  costSensitivity: "balanced"
};

export interface ProjectProfilePanelProps {
  profile: ProjectProfile;
  onChange: (patch: Partial<ProjectProfile>) => void;
}

function ProfileField({
  label,
  field,
  value,
  onChange
}: {
  label: string;
  field: keyof ProjectProfile;
  value: string;
  onChange: (patch: Partial<ProjectProfile>) => void;
}) {
  return (
    <label className="profile-field">
      <span className="profile-field__label">{label}</span>
      <input
        className="profile-field__input"
        type="text"
        name={field}
        value={value}
        onChange={(event) => onChange({ [field]: event.target.value } as Partial<ProjectProfile>)}
      />
    </label>
  );
}

export function ProjectProfilePanel({ profile, onChange }: ProjectProfilePanelProps) {
  return (
    <section className="feature-panel feature-panel--profile">
      <div className="feature-panel__header">
        <div>
          <p className="feature-panel__eyebrow">Context</p>
          <h2>Project Profile</h2>
        </div>
        <span className="feature-panel__badge">Design inputs</span>
      </div>

      <p className="feature-panel__lead">
        Set the operating assumptions before the copilot and risk review interpret the topology.
      </p>

      <div className="profile-grid">
        <ProfileField label="Environment Type" field="environmentType" value={profile.environmentType} onChange={onChange} />
        <ProfileField label="Availability Target" field="availability" value={profile.availability} onChange={onChange} />
        <ProfileField label="DR Requirement" field="drRequirement" value={profile.drRequirement} onChange={onChange} />
        <ProfileField label="Backup Expectation" field="backupExpectation" value={profile.backupExpectation} onChange={onChange} />
        <ProfileField label="Cost Sensitivity" field="costSensitivity" value={profile.costSensitivity} onChange={onChange} />
      </div>
    </section>
  );
}
