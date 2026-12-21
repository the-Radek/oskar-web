import Button from '@mui/material/Button';
import Link from 'next/link';
import EditDocumentIcon from '@mui/icons-material/EditDocument';

const APPLICATIONS_OPEN = false;

export default function ApplicationButton() {
  if (!APPLICATIONS_OPEN) return null;

  return (
    <Button
      size="large"
      variant="contained"
      component={Link}
      href="/prihlaska"
      startIcon={<EditDocumentIcon />}
      sx={{ alignSelf: 'center' }}
    >
      Podat přihlášku
    </Button>
  );
}
