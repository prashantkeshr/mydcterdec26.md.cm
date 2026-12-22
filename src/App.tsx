import { lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from '@/components/Layout'
import { AppProvider } from '@/context/AppContext'
import Home from '@/pages/Home'
import { NotFound } from '@/components/ui'

const Doctors = lazy(() => import('@/pages/Doctors').then((m) => ({ default: m.DoctorsPage })))
const DoctorDetail = lazy(() => import('@/pages/Doctors').then((m) => ({ default: m.DoctorDetailPage })))
const Hospitals = lazy(() => import('@/pages/Hospitals').then((m) => ({ default: m.HospitalsPage })))
const HospitalDetail = lazy(() => import('@/pages/Hospitals').then((m) => ({ default: m.HospitalDetailPage })))
const Specialties = lazy(() => import('@/pages/Specialties').then((m) => ({ default: m.SpecialtiesPage })))
const SpecialtyDetail = lazy(() => import('@/pages/Specialties').then((m) => ({ default: m.SpecialtyDetailPage })))
const Locations = lazy(() => import('@/pages/Locations').then((m) => ({ default: m.LocationsPage })))
const LocationDetail = lazy(() => import('@/pages/Locations').then((m) => ({ default: m.LocationDetailPage })))
const Services = lazy(() => import('@/pages/Services').then((m) => ({ default: m.ServicesPage })))
const ServiceDetail = lazy(() => import('@/pages/Services').then((m) => ({ default: m.ServiceDetailPage })))
const Library = lazy(() => import('@/pages/HealthLibrary').then((m) => ({ default: m.HealthLibraryPage })))
const Article = lazy(() => import('@/pages/HealthLibrary').then((m) => ({ default: m.ArticlePage })))
const About = lazy(() => import('@/pages/Static').then((m) => ({ default: m.AboutPage })))
const Contact = lazy(() => import('@/pages/Static').then((m) => ({ default: m.ContactPage })))
const Privacy = lazy(() => import('@/pages/Static').then((m) => ({ default: m.PrivacyPage })))
const Terms = lazy(() => import('@/pages/Static').then((m) => ({ default: m.TermsPage })))
const DataSources = lazy(() => import('@/pages/Static').then((m) => ({ default: m.DataSourcesPage })))
const Claim = lazy(() => import('@/pages/Static').then((m) => ({ default: m.ClaimProfilePage })))
const Appointment = lazy(() => import('@/pages/Tools').then((m) => ({ default: m.AppointmentPage })))
const Compare = lazy(() => import('@/pages/Tools').then((m) => ({ default: m.ComparePage })))
const Expertise = lazy(() => import('@/pages/Tools').then((m) => ({ default: m.ExpertisePage })))

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <AppProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="doctors" element={<Doctors />} />
            <Route path="doctors/:slug" element={<DoctorDetail />} />
            <Route path="hospitals" element={<Hospitals />} />
            <Route path="hospitals/:slug" element={<HospitalDetail />} />
            <Route path="specialties" element={<Specialties />} />
            <Route path="specialties/:slug" element={<SpecialtyDetail />} />
            <Route path="locations" element={<Locations />} />
            <Route path="locations/:country" element={<LocationDetail />} />
            <Route path="locations/:country/:second" element={<LocationDetail />} />
            <Route path="locations/:country/:second/:third" element={<LocationDetail />} />
            <Route path="services" element={<Services />} />
            <Route path="services/:slug" element={<ServiceDetail />} />
            <Route path="health-library" element={<Library />} />
            <Route path="health-library/:slug" element={<Article />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy-policy" element={<Privacy />} />
            <Route path="terms-and-conditions" element={<Terms />} />
            <Route path="data-sources" element={<DataSources />} />
            <Route path="claim-profile" element={<Claim />} />
            <Route path="appointment" element={<Appointment />} />
            <Route path="compare" element={<Compare />} />
            <Route path="expertise" element={<Expertise />} />
            <Route path="home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  )
}
