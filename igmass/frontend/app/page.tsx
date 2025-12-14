import StatusCard from '@/components/StatusCard';
import SchedulerToggle from '@/components/SchedulerToggle';
import GenerateNowButton from '@/components/GenerateNowButton';
import ImagesList from '@/components/ImagesList';
import LogsList from '@/components/LogsList';

export default function Home() {
  return (
    <div className="container">
      <div className="header">
        <h1>igmass</h1>
        <p>Sistema de Generación Automatizada de Imágenes</p>
      </div>

      <div className="grid">
        <StatusCard />
        <SchedulerToggle />
        <GenerateNowButton />
      </div>

      <ImagesList />
      <LogsList />
    </div>
  );
}
