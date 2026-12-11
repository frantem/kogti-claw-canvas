import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { SidebarProvider } from '@/components/ui/sidebar';
import { MastersManagement } from './MastersManagement';
import { GalleryManagement } from './GalleryManagement';
import { SettingsManagement } from './SettingsManagement';
import { HeroManagement } from './HeroManagement';
import HeadingsManagement from './HeadingsManagement';
import { LoyaltyManagement } from './LoyaltyManagement';

export function AdminLayout() {
  const [activeSection, setActiveSection] = useState('hero');

  const renderContent = () => {
    switch (activeSection) {
      case 'hero':
        return <HeroManagement />;
      case 'masters':
        return <MastersManagement />;
      case 'gallery':
        return <GalleryManagement />;
      case 'settings':
        return <SettingsManagement />;
      case 'loyalty':
        return <LoyaltyManagement />;
      case 'headings':
        return <HeadingsManagement />;
      default:
        return <HeroManagement />;
    }
  };

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-cream to-secondary">
        <AdminSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
        <div className="flex-1 flex flex-col">
          <AdminHeader />
          <main className="flex-1 p-6 bg-gradient-to-br from-cream/60 to-rosegold-light/20">
            <div className="max-w-7xl mx-auto">
              {renderContent()}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}