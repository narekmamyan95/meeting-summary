import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { paths } from './paths';

export function RedirectHome() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate(paths.home, { replace: true });
  }, [navigate]);

  return null;
}
