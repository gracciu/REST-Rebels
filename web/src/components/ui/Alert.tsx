import { CircleAlert } from 'lucide-react';

/** Kotak pesan galat di atas form (mis. "NIK sudah terdaftar"). */
export function Alert({ message }: { message: string }) {
  return (
    <div className="alert alert--error" role="alert">
      <CircleAlert size={18} aria-hidden />
      <p>{message}</p>
    </div>
  );
}
