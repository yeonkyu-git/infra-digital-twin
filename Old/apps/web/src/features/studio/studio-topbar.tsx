import type { ReactNode } from "react";

export interface StudioTopbarProps {
  layerToolbar: ReactNode;
}

export function StudioTopbar({ layerToolbar }: StudioTopbarProps) {
  return (
    <header className="shell__header shell__header--studio" data-testid="studio-topbar">
      <div className="studio-topbar__brand">
        <p className="shell__eyebrow">인프라 디지털 트윈</p>
        <h1>설계 스튜디오</h1>
        <p className="studio-topbar__subtitle">토폴로지 작업 공간</p>
      </div>

      <div className="studio-topbar__actions" aria-label="스튜디오 작업">
        <button type="button" className="studio-topbar__action">
          새 캔버스
        </button>
        <button type="button" className="studio-topbar__action">
          저장
        </button>
        <button type="button" className="studio-topbar__action">
          불러오기
        </button>
        <button type="button" className="studio-topbar__action">
          검증
        </button>
        <button type="button" className="studio-topbar__action studio-topbar__action--primary">
          AI 리뷰
        </button>
      </div>

      <div className="studio-topbar__layers">{layerToolbar}</div>
    </header>
  );
}
