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
    <section className="feature-panel feature-panel--profile feature-panel--secondary">
      <div className="feature-panel__header">
        <div>
          <p className="feature-panel__eyebrow">컨텍스트</p>
          <h2>프로젝트 프로필</h2>
        </div>
        <span className="feature-panel__badge">검토 기준</span>
      </div>

      <p className="feature-panel__lead">
        AI 권고와 리스크 검토가 토폴로지를 해석하기 전에 운영 조건을 먼저 정리합니다.
      </p>

      <div className="profile-grid">
        <ProfileField label="운영 환경" field="environmentType" value={profile.environmentType} onChange={onChange} />
        <ProfileField label="가용성 목표" field="availability" value={profile.availability} onChange={onChange} />
        <ProfileField label="DR 요구사항" field="drRequirement" value={profile.drRequirement} onChange={onChange} />
        <ProfileField label="백업 주기" field="backupExpectation" value={profile.backupExpectation} onChange={onChange} />
        <ProfileField label="비용 민감도" field="costSensitivity" value={profile.costSensitivity} onChange={onChange} />
      </div>
    </section>
  );
}
