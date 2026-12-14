'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowLeft, ArrowRight, Eye, EyeSlash, Sparkle} from '@phosphor-icons/react';
import {createClient} from '@/lib/supabase/client';
import {Button} from '@/components/ui/button';

export function AuthForm({mode}: {mode: 'login' | 'register'}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const isRegister = mode === 'register';
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const supabase = createClient();
      if (isRegister) {
        const {data, error: authError} = await supabase.auth.signUp({email, password, options: {data: {full_name: name}}});
        if (authError) throw authError;
        if (data.session) router.push('/workspace');
        else setMessage('Fast geschafft! Bitte bestÃ¤tige deine E-Mail-Adresse.');
      } else {
        const {error: authError} = await supabase.auth.signInWithPassword({email, password});
        if (authError) throw authError;
        router.push('/workspace'); router.refresh();
      }
    } catch (cau¶»§q«^