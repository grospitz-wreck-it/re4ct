import {redirect} from 'next/navigation';

export default function LegacySocialAccountsPage() {
  redirect('/workspace?open_social=1');
}
