import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layers, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useStore } from '../store/useStore';
import { api } from '../services/api';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { dispatch } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password) { setError('Please fill in all fields'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setIsLoading(true);
    try {
      const user = await api.auth.register(name.trim(), email.trim(), password);
      dispatch({ type: 'SET_USER', payload: user });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-brand-accent/20 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-brand-secondary/20 rounded-full blur-3xl" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Link to="/" className="flex justify-center items-center space-x-2 mb-8">
          <div className="w-10 h-10 bg-brand-accent rounded-xl flex items-center justify-center shadow-lg shadow-brand-accent/20">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <span className="text-3xl font-bold text-white tracking-tight">Progressly</span>
        </Link>
        <h2 className="mt-6 text-center text-2xl font-bold text-white">Create your account</h2>
        <p className="mt-2 text-center text-sm text-brand-muted">Join thousands of teams already using Progressly.</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="glass-panel py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10 border border-brand-border/50">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && <div className="p-3 rounded-md bg-brand-danger/10 border border-brand-danger/20 text-brand-danger text-sm text-center">{error}</div>}
            <Input label="Full Name" type="text" required value={name} onChange={e => setName(e.target.value)} icon={<User className="w-5 h-5" />} placeholder="John Doe" />
            <Input label="Email address" type="email" required value={email} onChange={e => setEmail(e.target.value)} icon={<Mail className="w-5 h-5" />} placeholder="you@example.com" />
            <Input label="Password" type="password" required value={password} onChange={e => setPassword(e.target.value)} icon={<Lock className="w-5 h-5" />} placeholder="min. 6 characters" />
            <Button type="submit" fullWidth isLoading={isLoading} icon={!isLoading ? <ArrowRight className="w-4 h-4" /> : undefined} className="mt-2">Create Account</Button>
          </form>
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-brand-border" /></div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-brand-surface text-brand-muted">Already have an account?</span>
              </div>
            </div>
            <div className="mt-6 text-center">
              <Link to="/login" className="font-medium text-brand-highlight hover:text-white transition-colors">Sign in instead</Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
