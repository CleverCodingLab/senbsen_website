import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, CheckCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useQuoteModal } from '@/hooks/useQuoteModal';
import { toast } from '@/hooks/use-toast';
import { quoteFormSchema, type QuoteFormData } from '@/lib/validations';
import { submitQuote } from '@/lib/api';
import { trackLead } from '@/lib/metaPixel';
import { useNavigate } from 'react-router-dom';

const defaultValues: QuoteFormData = {
  name: '',
  phone: '',
  email: '',
  message: '',
};

const QuoteModal = () => {
  const { isOpen, closeModal } = useQuoteModal();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    clearErrors,
  } = useForm<QuoteFormData>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues,
  });

  // Reset form and clear errors when modal is closed so it opens fresh next time
  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    reset(defaultValues);
    clearErrors();
    setIsSuccess(false);
    closeModal();
  }, [closeModal, reset, clearErrors, isSubmitting]);

  // Clear form state when modal opens so we always start fresh
  useEffect(() => {
    if (isOpen) {
      reset(defaultValues);
      clearErrors();
      setIsSuccess(false);
    }
  }, [isOpen, reset, clearErrors]);

  const onSubmit = async (data: QuoteFormData) => {
    setIsSubmitting(true);

    try {
      const response = await submitQuote(data);

      if (response.error) {
        toast({
          title: 'Error',
          description: response.error,
          variant: 'destructive',
        });
      } else {
        setIsSuccess(true);
        trackLead({ source: 'quote_modal' });
        toast({
          title: 'Quote Request Sent!',
          description: 'Our team will contact you shortly.',
        });

        // Redirect to a dedicated thank-you page for analytics/ad attribution.
        // Keep replace=true so refresh/back doesn't create extra history noise.
        setTimeout(() => {
          setIsSuccess(false);
          reset(defaultValues);
          clearErrors();
          closeModal();
          try {
            sessionStorage.setItem('thankyou:allow', JSON.stringify({ source: 'quote', ts: Date.now() }));
          } catch {
            // ignore
          }
          navigate('/thank-you?source=quote');
        }, 600);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-foreground/60 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal - border matches backdrop to hide white edge at rounded corners */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-card rounded-[2rem] md:rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden ring-1 ring-card"
          >
            {/* Header */}
            <div className="bg-[#384252] px-6 py-5 rounded-t-[2rem] md:rounded-t-[2rem]">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-primary-foreground">
                  Get A Quote
                </h2>
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-primary-foreground/70 hover:text-primary-foreground transition-colors p-1 rounded-lg hover:bg-primary-foreground/10"
                  disabled={isSubmitting}
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-primary-foreground/70 text-sm mt-1">
                Fill in your details and we'll get back to you shortly.
              </p>
            </div>

            {/* Form */}
            <div className="p-6">
              {isSuccess ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-8"
                >
                  <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-success" />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                    Request Sent Successfully!
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Our team will contact you within 24 hours.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      {...register('name')}
                      placeholder="Enter your name"
                      disabled={isSubmitting}
                      className={`mt-1 ${errors.name ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                      aria-invalid={!!errors.name}
                    />
                    {errors.name && (
                      <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone / WhatsApp *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      {...register('phone')}
                      placeholder="+91 98765 43210"
                      disabled={isSubmitting}
                      className={`mt-1 ${errors.phone ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                      aria-invalid={!!errors.phone}
                    />
                    {errors.phone && (
                      <p className="text-sm text-destructive mt-1">{errors.phone.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      {...register('email')}
                      placeholder="your@email.com"
                      disabled={isSubmitting}
                      className={`mt-1 ${errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                      aria-invalid={!!errors.email}
                    />
                    {errors.email && (
                      <p className="text-sm text-destructive mt-1">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      {...register('message')}
                      placeholder="Tell us about your requirements..."
                      rows={3}
                      disabled={isSubmitting}
                      className={`mt-1 ${errors.message ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                      aria-invalid={!!errors.message}
                    />
                    {errors.message && (
                      <p className="text-sm text-destructive mt-1">{errors.message.message}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#e54d14] text-white font-semibold hover:bg-[#ff5e1f] hover:scale-[1.02] hover:shadow-lg hover:shadow-[#e54d14]/30 transition-all duration-200 active:scale-[0.85] rounded-[2rem] md:rounded-[2rem]"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Send className="w-4 h-4" />
                        Submit Request
                      </span>
                    )}
                  </Button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuoteModal;