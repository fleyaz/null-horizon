'use client';

import dynamic from 'next/dynamic';
import TopNav from '@/components/hud/TopNav';
import ControlDock from '@/components/hud/ControlDock';
import ExhibitDrawer from '@/components/hud/ExhibitDrawer';
import AxiomModal from '@/components/hud/AxiomModal';
import LoadingVeil from '@/components/hud/LoadingVeil';

const AbyssCanvas = dynamic(() => import('@/components/canvas/AbyssCanvas'), {
  ssr: false,
});

export default function Home() {
  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#030508] text-ink">
      <AbyssCanvas />
      <TopNav />
      <ControlDock />
      <ExhibitDrawer />
      <AxiomModal />
      <LoadingVeil />
    </main>
  );
}
