import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from '@/lib/auth';
import { HomePage } from '@/pages/HomePage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminProfilePage } from '@/pages/admin/AdminProfilePage';
import { AdminExperiencePage } from '@/pages/admin/AdminExperiencePage';
import { AdminProjectsPage } from '@/pages/admin/AdminProjectsPage';
import { AdminGalleryPage } from '@/pages/admin/AdminGalleryPage';
import { AdminCertificatesPage } from '@/pages/admin/AdminCertificatesPage';
import { AdminEducationPage } from '@/pages/admin/AdminEducationPage';
import { AdminSkillsPage } from '@/pages/admin/AdminSkillsPage';
import { AdminLearningPage } from '@/pages/admin/AdminLearningPage';
import { AdminResumePage } from '@/pages/admin/AdminResumePage';
import { AdminContactPage } from '@/pages/admin/AdminContactPage';
import { AdminSocialsPage } from '@/pages/admin/AdminSocialsPage';
import { AdminMediaPage } from '@/pages/admin/AdminMediaPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';
import { AdminAccountPage } from '@/pages/admin/AdminAccountPage';

export function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            {/* Public portfolio */}
            <Route path="/" element={<HomePage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />

            {/* Admin authentication */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin CMS */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="profile" element={<AdminProfilePage />} />
              <Route path="experience" element={<AdminExperiencePage />} />
              <Route path="projects" element={<AdminProjectsPage />} />
              <Route path="gallery" element={<AdminGalleryPage />} />
              <Route path="certificates" element={<AdminCertificatesPage />} />
              <Route path="education" element={<AdminEducationPage />} />
              <Route path="skills" element={<AdminSkillsPage />} />
              <Route path="learning" element={<AdminLearningPage />} />
              <Route path="resume" element={<AdminResumePage />} />
              <Route path="contact" element={<AdminContactPage />} />
              <Route path="socials" element={<AdminSocialsPage />} />
              <Route path="media" element={<AdminMediaPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="account" element={<AdminAccountPage />} />
            </Route>

            {/* Custom 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </HelmetProvider>
  );
}
