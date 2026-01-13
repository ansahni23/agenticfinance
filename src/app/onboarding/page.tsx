'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import type { FinancialGoal } from '@/types';

const FINANCIAL_GOALS: { value: FinancialGoal; label: string; description: string }[] = [
  { value: 'build_emergency_fund', label: 'Build Emergency Fund', description: 'Save 3-6 months of expenses' },
  { value: 'pay_off_debt', label: 'Pay Off Debt', description: 'Reduce credit card and loan balances' },
  { value: 'maximize_rewards', label: 'Maximize Rewards', description: 'Get the most from credit card points' },
  { value: 'save_for_purchase', label: 'Save for Purchase', description: 'Save for a specific goal' },
  { value: 'invest_for_future', label: 'Invest for Future', description: 'Build long-term wealth' },
  { value: 'track_spending', label: 'Track Spending', description: 'Understand where money goes' },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();

  // Form state
  const [fullName, setFullName] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<FinancialGoal[]>([]);
  const [riskTolerance, setRiskTolerance] = useState('');

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const toggleGoal = (goal: FinancialGoal) => {
    setSelectedGoals((prev) =>
      prev.includes(goal)
        ? prev.filter((g) => g !== goal)
        : [...prev, goal]
    );
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        toast({
          title: 'Error',
          description: 'Please sign in to continue',
          variant: 'destructive',
        });
        router.push('/auth/login');
        return;
      }

      const { error } = await supabase
        .from('user_profiles')
        .update({
          full_name: fullName,
          employment_status: employmentStatus,
          monthly_income: monthlyIncome ? parseFloat(monthlyIncome) : null,
          financial_goals: selectedGoals,
          risk_tolerance: riskTolerance,
          onboarding_completed: true,
        })
        .eq('user_id', user.id);

      if (error) {
        toast({
          title: 'Error',
          description: error.message,
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Welcome to FinnAI!',
        description: 'Your profile has been set up successfully',
      });

      router.push('/dashboard');
      router.refresh();
    } catch {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return fullName.trim().length > 0;
      case 2:
        return employmentStatus !== '';
      case 3:
        return selectedGoals.length > 0;
      case 4:
        return riskTolerance !== '';
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Step {step} of {totalSteps}
            </span>
            <span className="text-sm font-medium text-emerald-500">
              {Math.round(progress)}% complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>

        <CardContent className="min-h-[300px]">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <CardTitle className="text-2xl mb-2">Let&apos;s get to know you</CardTitle>
                <CardDescription>
                  We&apos;ll personalize your experience based on your profile
                </CardDescription>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">What&apos;s your name?</Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Employment */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <CardTitle className="text-2xl mb-2">Your situation</CardTitle>
                <CardDescription>
                  This helps us tailor advice to your circumstances
                </CardDescription>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Employment Status</Label>
                  <Select value={employmentStatus} onValueChange={setEmploymentStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your status" />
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
                  <Label htmlFor="income">Monthly Income (optional)</Label>
                  <Input
                    id="income"
                    type="number"
                    placeholder="$0.00"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    This helps us provide better savings recommendations
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Financial Goals */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <CardTitle className="text-2xl mb-2">Your financial goals</CardTitle>
                <CardDescription>
                  Select all that apply - you can change these later
                </CardDescription>
              </div>
              <div className="grid gap-3">
                {FINANCIAL_GOALS.map((goal) => (
                  <button
                    key={goal.value}
                    onClick={() => toggleGoal(goal.value)}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      selectedGoals.includes(goal.value)
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-border hover:border-emerald-500/50'
                    }`}
                  >
                    <div className="font-medium">{goal.label}</div>
                    <div className="text-sm text-muted-foreground">{goal.description}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Risk Tolerance */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <CardTitle className="text-2xl mb-2">Risk tolerance</CardTitle>
                <CardDescription>
                  How comfortable are you with financial risk?
                </CardDescription>
              </div>
              <div className="grid gap-3">
                <button
                  onClick={() => setRiskTolerance('conservative')}
                  className={`p-4 rounded-lg border text-left transition-all ${
                    riskTolerance === 'conservative'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-border hover:border-emerald-500/50'
                  }`}
                >
                  <div className="font-medium">Conservative</div>
                  <div className="text-sm text-muted-foreground">
                    I prefer stability and am okay with slower growth
                  </div>
                </button>
                <button
                  onClick={() => setRiskTolerance('moderate')}
                  className={`p-4 rounded-lg border text-left transition-all ${
                    riskTolerance === 'moderate'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-border hover:border-emerald-500/50'
                  }`}
                >
                  <div className="font-medium">Moderate</div>
                  <div className="text-sm text-muted-foreground">
                    I&apos;m open to some risk for better returns
                  </div>
                </button>
                <button
                  onClick={() => setRiskTolerance('aggressive')}
                  className={`p-4 rounded-lg border text-left transition-all ${
                    riskTolerance === 'aggressive'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-border hover:border-emerald-500/50'
                  }`}
                >
                  <div className="font-medium">Aggressive</div>
                  <div className="text-sm text-muted-foreground">
                    I&apos;m comfortable with higher risk for potential higher returns
                  </div>
                </button>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 1}
          >
            Back
          </Button>
          {step < totalSteps ? (
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
            >
              Continue
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              disabled={!canProceed() || isLoading}
              className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
            >
              {isLoading ? 'Setting up...' : 'Complete Setup'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
