'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { User, Shield, Bell, Trash2, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store';
import type { UserProfile } from '@/types';

export default function SettingsPage() {
  const [profile, setProfile] = useState<Partial<UserProfile>>({});
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const supabase = createClient();
  const { toast } = useToast();
  const router = useRouter();
  const { reset } = useAppStore();

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setEmail(user.email || '');

      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('user_profiles')
        .update({
          full_name: profile.full_name,
          employment_status: profile.employment_status,
          monthly_income: profile.monthly_income,
          risk_tolerance: profile.risk_tolerance,
        })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: 'Settings saved',
        description: 'Your profile has been updated',
      });
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to save settings',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    reset();
    router.push('/auth/login');
    router.refresh();
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      // In production, you'd call a server action to delete the user
      toast({
        title: 'Account deletion',
        description: 'Please contact support to delete your account.',
      });
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to delete account',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400">Manage your account and preferences</p>
      </div>

      {/* Profile Settings */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile
          </CardTitle>
          <CardDescription>Your personal information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={email} disabled className="bg-slate-800/50" />
            <p className="text-xs text-slate-500">Email cannot be changed</p>
          </div>
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input
              value={profile.full_name || ''}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              placeholder="Enter your name"
            />
          </div>
          <div className="space-y-2">
            <Label>Employment Status</Label>
            <Select
              value={profile.employment_status || ''}
              onValueChange={(v) => setProfile({ ...profile, employment_status: v as UserProfile['employment_status'] })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Student</SelectItem>
                <SelectItem value="employed">Employed</SelectItem>
                <SelectItem value="self_employed">Self-Employed</SelectItem>
                <SelectItem value="unemployed">Unemployed</SelectItem>
                <SelectItem value="retired">Retired</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Monthly Income</Label>
            <Input
              type="number"
              value={profile.monthly_income || ''}
              onChange={(e) => setProfile({ ...profile, monthly_income: parseFloat(e.target.value) || null })}
              placeholder="$0.00"
            />
          </div>
          <div className="space-y-2">
            <Label>Risk Tolerance</Label>
            <Select
              value={profile.risk_tolerance || ''}
              onValueChange={(v) => setProfile({ ...profile, risk_tolerance: v as UserProfile['risk_tolerance'] })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select tolerance" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="conservative">Conservative</SelectItem>
                <SelectItem value="moderate">Moderate</SelectItem>
                <SelectItem value="aggressive">Aggressive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={handleSaveProfile}
            disabled={isSaving}
            className="bg-gradient-to-r from-emerald-500 to-cyan-500"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security
          </CardTitle>
          <CardDescription>Manage your account security</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <h4 className="font-medium text-white mb-1">Password</h4>
            <p className="text-sm text-slate-400 mb-3">
              Change your password to keep your account secure
            </p>
            <Button variant="outline" size="sm">
              Change Password
            </Button>
          </div>
          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <h4 className="font-medium text-white mb-1">Connected Accounts</h4>
            <p className="text-sm text-slate-400 mb-3">
              Manage your linked bank accounts and credit cards
            </p>
            <Button variant="outline" size="sm" onClick={() => router.push('/dashboard')}>
              Manage Accounts
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>How we communicate with you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-white">Email Notifications</p>
                <p className="text-sm text-slate-400">Receive weekly spending summaries</p>
              </div>
              <Button variant="outline" size="sm">Configure</Button>
            </div>
            <Separator className="bg-slate-800" />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-white">Push Notifications</p>
                <p className="text-sm text-slate-400">Real-time alerts for important events</p>
              </div>
              <Button variant="outline" size="sm">Configure</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="bg-slate-900 border-red-900/50">
        <CardHeader>
          <CardTitle className="text-red-400 flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border border-red-900/50 bg-red-950/20">
            <div>
              <p className="font-medium text-white">Sign Out</p>
              <p className="text-sm text-slate-400">Sign out of your account</p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
          <div className="flex items-center justify-between p-4 rounded-lg border border-red-900/50 bg-red-950/20">
            <div>
              <p className="font-medium text-white">Delete Account</p>
              <p className="text-sm text-slate-400">Permanently delete your account and data</p>
            </div>
            <Button variant="destructive" onClick={handleDeleteAccount}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
