import { redirect } from 'next/navigation';

export default function TokenRedirect({ searchParams }: { searchParams: { token?: string } }) {
  if (!searchParams.token) {
    redirect('/');
  }
  redirect(`/t/${searchParams.token}`);
}
