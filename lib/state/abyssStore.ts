import { CameraPresetId } from '@/lib/config/sceneConfig';

export type ExhibitId =
  | 'euler'
  | 'logistic-mandelbrot'
  | 'bsm'
  | 'ito'
  | 'transformer';

export type NavSection = 'SANCTUM' | 'ARCHIVE' | 'AXIOM';

export interface AbyssState {
  cameraPreset: CameraPresetId;
  activeSection: NavSection;
  morphOverride: number | null;
  morphCurrent: number;
  activeExhibitId: ExhibitId | null;
  hoveredExhibitId: ExhibitId | null;
  cameraLocked: boolean;
  axiomOpen: boolean;
  soundEnabled: boolean;
  isReady: boolean;
  loadProgress: number;
}

type Listener = (state: AbyssState) => void;

const initialState: AbyssState = {
  cameraPreset: 'VOID',
  activeSection: 'SANCTUM',
  morphOverride: null,
  morphCurrent: 0.35,
  activeExhibitId: null,
  hoveredExhibitId: null,
  cameraLocked: false,
  axiomOpen: true,
  soundEnabled: true,
  isReady: false,
  loadProgress: 0,
};

class AbyssStore {
  private state: AbyssState = { ...initialState };
  private listeners = new Set<Listener>();

  getState(): AbyssState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setState(partial: Partial<AbyssState>) {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach((fn) => fn(this.state));
  }

  setCameraPreset(preset: CameraPresetId) {
    const sectionMap: Record<CameraPresetId, NavSection> = {
      VOID: 'SANCTUM',
      MANDELBROT: 'SANCTUM',
      BIFURCATION: 'SANCTUM',
      ARCHIVE: 'ARCHIVE',
      SINGULARITY: 'AXIOM',
      ZENITH: 'SANCTUM',
    };
    this.setState({
      cameraPreset: preset,
      activeSection: sectionMap[preset],
      // Leaving ARCHIVE by any path (camera buttons, wheel, scroll) must clear
      // the focused exhibit; otherwise non-active steles stay dimmed/transparent.
      activeExhibitId: preset === 'ARCHIVE' ? this.state.activeExhibitId : null,
      morphOverride: null,
      ...(preset === 'SINGULARITY' ? { axiomOpen: true } : {}),
    });
  }

  setSection(section: NavSection) {
    if (section === 'SANCTUM') {
      this.setState({ activeSection: 'SANCTUM', cameraPreset: 'VOID', activeExhibitId: null, morphOverride: null });
    } else if (section === 'ARCHIVE') {
      this.setState({
        activeSection: 'ARCHIVE',
        cameraPreset: 'ARCHIVE',
        activeExhibitId: this.state.activeExhibitId ?? 'logistic-mandelbrot',
        morphOverride: null,
      });
    } else {
      this.setState({
        activeSection: 'AXIOM',
        cameraPreset: 'SINGULARITY',
        activeExhibitId: null,
        morphOverride: null,
        axiomOpen: true,
      });
    }
  }

  dismissAxiom() {
    if (!this.state.axiomOpen) return;
    this.setState({ axiomOpen: false });
  }

  setMorphOverride(value: number | null) {
    this.setState({ morphOverride: value });
  }

  setMorphCurrent(value: number) {
    if (Math.abs(this.state.morphCurrent - value) < 0.002) return;
    this.setState({ morphCurrent: value });
  }

  selectExhibit(id: ExhibitId | null) {
    if (id === null) {
      this.setState({ activeExhibitId: null, activeSection: 'SANCTUM', cameraPreset: 'VOID' });
    } else {
      this.setState({ activeExhibitId: id, activeSection: 'ARCHIVE', cameraPreset: 'ARCHIVE' });
    }
  }

  setHoveredExhibit(id: ExhibitId | null) {
    if (this.state.hoveredExhibitId === id) return;
    this.setState({ hoveredExhibitId: id });
  }

  toggleCameraLock() {
    this.setState({ cameraLocked: !this.state.cameraLocked });
  }

  setSoundEnabled(enabled: boolean) {
    if (this.state.soundEnabled === enabled) return;
    this.setState({ soundEnabled: enabled });
  }

  setLoadProgress(progress: number) {
    this.setState({ loadProgress: Math.min(100, Math.max(0, Math.round(progress))) });
  }

  markReady() {
    if (this.state.isReady) return;
    this.setState({ isReady: true, loadProgress: 100 });
  }
}

export const abyssStore = new AbyssStore();
