import { useNavigate } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/States';

export function NotFound() {
  const navigate = useNavigate();
  return (
    <Card>
      <EmptyState
        icon={SearchX}
        title="Halaman tidak ditemukan"
        message="Alamat yang Anda buka tidak tersedia."
        action={
          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/')}>
            Kembali ke Dashboard
          </Button>
        }
      />
    </Card>
  );
}
