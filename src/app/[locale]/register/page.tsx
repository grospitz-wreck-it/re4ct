import {AuthForm} from '@/components/auth/auth-form';

export default async function RegisterPage({
  searchParams,
  params
}: {
  searchParams: Promise<{next?: string}>;
  params: Promise<{locale: string}>;
}) {
  const [{next}, {locale}] = await Promise.all([searchParams, params]);
  return <AuthForm mode="register" nextPath={next} locale={locale}/>;
}
