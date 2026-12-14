import { createBrowserRouter } from 'react-router-dom';
import { LandingPage } from '@/features/landing/LandingPage';
import { ROUTES } from './paths';

export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: <LandingPage />
  }
]);
