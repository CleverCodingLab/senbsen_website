import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { leadFormSchema, type LeadFormData } from '@/lib/validations';
import { submitLead } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { trackLead } from '@/lib/metaPixel';

interface LeadFormPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const LeadFormPopup: React.FC<LeadFormPopupProps> = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<LeadFormData>({ name: '', mobile: '', email: '', city: '', company: '' });
  const [localErrors, setLocalErrors] = useState<{ mobile?: string; email?: string }>({});
  const navigate = useNavigate();

  // Validate mobile number (only + and digits)
  const validateMobile = (mobile: string): string | undefined => {
    if (!mobile.trim()) {
      return 'Mobile number is required';
    }
    const mobileRegex = /^\+?[0-9]+$/;
    if (!mobileRegex.test(mobile)) {
      return 'Mobile number can only contain + and numbers';
    }
    if (mobile.replace('+', '').length < 10) {
      return 'Mobile number must be at least 10 digits';
    }
    return undefined;
  };

  // Validate email
  const validateEmail = (email: string): string | undefined => {
    if (!email.trim()) {
      return 'Email is required';
    }
    const emailRegex = /^[\S]+@[\S]+\.[\S]+$/;
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address';
    }
    return undefined;
  };

  // Handle mobile input change with validation
  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow + and digits
    if (value === '' || /^\+?[0-9]*$/.test(value)) {
      setForm({ ...form, mobile: value });
      if (localErrors.mobile) {
        const error = validateMobile(value);
        setLocalErrors({ ...localErrors, mobile: error });
      }
    }
  };

  // Handle email input change with validation
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setForm({ ...form, email: value });
    if (localErrors.email) {
      const error = validateEmail(value);
      setLocalErrors({ ...localErrors, email: error });
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Omit<LeadFormData, 'mobile' | 'email'>>({
    resolver: zodResolver(leadFormSchema.omit({ mobile: true, email: true })),
    defaultValues: {
      name: '',
      city: '',
      company: '',
    },
  });

  const onSubmit = async (dataFromHookForm: Omit<LeadFormData, 'mobile' | 'email'>) => {
    // Combine data from react-hook-form and local state
    const combinedData: LeadFormData = { ...form, ...dataFromHookForm };

    // Validate mobile number and email format
    const mobileError = validateMobile(combinedData.mobile);
    const emailError = validateEmail(combinedData.email);

    if (mobileError || emailError) {
      setLocalErrors({
        mobile: mobileError,
        email: emailError,
      });
      toast({
        title: 'Validation Error',
        description: mobileError || emailError,
        variant: 'destructive',
      });
      return;
    }

    // Check if all required fields are filled
    if (!combinedData.name.trim() || !combinedData.email.trim() || !combinedData.mobile.trim()) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields (Name, Email, Mobile).',
        variant: 'destructive',
      });
      return;
    }

    setLocalErrors({});
    setIsSubmitting(true);

    try {
      const response = await submitLead({
        name: combinedData.name ?? '',
        mobile: combinedData.mobile ?? '',
        email: combinedData.email ?? '',
        city: combinedData.city ?? '',
        company: combinedData.company ?? '',
        source: 'promotional_popup',
      });

      if (response.error) {
        toast({
          title: 'Error',
          description: response.error,
          variant: 'destructive',
        });
      } else {
        reset(); // Resets fields managed by react-hook-form
        setForm({ name: '', mobile: '', email: '', city: '', company: '' }); // Resets local state
        trackLead({ source: 'promotional_popup' });
        onClose();
        try {
          sessionStorage.setItem('thankyou:allow', JSON.stringify({ source: 'promotional_popup', ts: Date.now() }));
        } catch {
          // ignore
        }
        navigate('/thank-you?source=promotional_popup');
      }
    } catch (error) {
      console.error('Lead submission error:', error);
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative bg-white rounded-3xl p-8 w-full max-w-md shadow-elevated"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-6 h-6" />
          </button>

          {/* Header */}
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-foreground mb-2">
              Get Machine Details
            </h3>
            <p className="text-muted-foreground">
              Fill in your details for a personalized quote
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Name *"
                {...register('name')}
                disabled={isSubmitting}
                className="input-field"
              />
              {errors.name && (
                <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <input
                type="text"
                placeholder="Email *"
                value={form.email}
                onChange={handleEmailChange}
                onBlur={() => {
                  const error = validateEmail(form.email);
                  setLocalErrors({ ...localErrors, email: error });
                }}
                disabled={isSubmitting}
                className="input-field"
              />
              {localErrors.email && (
                <p className="text-sm text-destructive mt-1">{localErrors.email}</p>
              )}
            </div>

            <div>
              <input
                type="text"
                placeholder="Mobile Number *"
                value={form.mobile}
                onChange={handleMobileChange}
                onBlur={() => {
                  const error = validateMobile(form.mobile);
                  setLocalErrors({ ...localErrors, mobile: error });
                }}
                disabled={isSubmitting}
                className="input-field"
              />
              {localErrors.mobile && (
                <p className="text-sm text-destructive mt-1">{localErrors.mobile}</p>
              )}
            </div>

            <div>
              <input
                type="text"
                placeholder="City"
                {...register('city')}
                disabled={isSubmitting}
                className="input-field"
              />
              {errors.city && (
                <p className="text-sm text-destructive mt-1">{errors.city.message}</p>
              )}
            </div>

            <div>
              <input
                type="text"
                placeholder="Factory / Company Name"
                {...register('company')}
                disabled={isSubmitting}
                className="input-field"
              />
              {errors.company && (
                <p className="text-sm text-destructive mt-1">{errors.company.message}</p>
              )}
            </div>

            <motion.button
              type="submit"
              className="btn-primary-promo w-full flex items-center justify-center gap-2"
              whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
              whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Request Details'
              )}
            </motion.button>
          </form>
        </motion.div>
      </motion.div>
    </>
  );
};

export default LeadFormPopup;