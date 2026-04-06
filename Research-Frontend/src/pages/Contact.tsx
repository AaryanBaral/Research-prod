import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2, Mail, MapPin, Twitter } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    reason: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsSubmitting(false);
    setIsSubmitted(true);
    toast({
      title: "Message sent!",
      description: "Thank you for reaching out. I'll get back to you soon.",
    });
  };

  return (
    <>
      <Helmet>
        <title>Contact | Doc Research</title>
        <meta
          name="description"
          content="Get in touch for collaboration, academic inquiries, or press requests."
        />
      </Helmet>
      <Layout>
        <div className="min-h-screen py-8">
          <div className="container mx-auto px-6">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <span className="text-primary text-sm font-medium tracking-wider uppercase">
                Get in Touch
              </span>
              <h1 className="font-display text-4xl md:text-5xl mt-4 mb-4">
                Contact
              </h1>
              <p className="text-muted-foreground">
                Interested in collaboration, have a press inquiry, or want to 
                discuss research opportunities? I'd love to hear from you.
              </p>
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-12 max-w-5xl mx-auto">
              {/* Contact Info */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="lg:col-span-1 space-y-6"
              >
                <div className="p-6 rounded-xl bg-card border border-border/50">
                  <h3 className="font-display text-xl mb-4">Contact Information</h3>
                  
                  <div className="space-y-4">
                    <a
                      href="mailto:research@docresearch.com"
                      className="flex items-center gap-3 text-sm hover:text-primary transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Mail className="w-5 h-5 text-primary" />
                      </div>
                      <span>research@docresearch.com</span>
                    </a>

                    <div className="flex items-center gap-3 text-sm">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-primary" />
                      </div>
                      <span className="text-muted-foreground">
                        Oxford, United Kingdom
                      </span>
                    </div>

                    <a
                      href="https://twitter.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-sm hover:text-primary transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Twitter className="w-5 h-5 text-primary" />
                      </div>
                      <span>@DocResearch</span>
                    </a>
                  </div>
                </div>

                <div className="p-6 rounded-xl bg-card border border-border/50">
                  <h3 className="font-display text-xl mb-2">Response Time</h3>
                  <p className="text-sm text-muted-foreground">
                    I typically respond to inquiries within 2-3 business days. 
                    For urgent matters, please indicate so in your message.
                  </p>
                </div>
              </motion.div>

              {/* Contact Form */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="lg:col-span-2"
              >
                <div className="p-8 rounded-2xl bg-card border border-border/50">
                  <AnimatePresence mode="wait">
                    {isSubmitted ? (
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-12"
                      >
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", delay: 0.2 }}
                          className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6"
                        >
                          <CheckCircle2 className="w-10 h-10 text-primary" />
                        </motion.div>
                        <h3 className="font-display text-2xl mb-2">
                          Message Sent!
                        </h3>
                        <p className="text-muted-foreground">
                          Thank you for reaching out. I'll get back to you soon.
                        </p>
                        <Button
                          variant="outline"
                          className="mt-6"
                          onClick={() => {
                            setIsSubmitted(false);
                            setFormData({ name: "", email: "", reason: "", message: "" });
                          }}
                        >
                          Send Another Message
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onSubmit={handleSubmit}
                        className="space-y-6"
                      >
                        <div className="grid sm:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Name</label>
                            <Input
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              placeholder="Your name"
                              required
                              className="bg-background"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Email</label>
                            <Input
                              type="email"
                              name="email"
                              value={formData.email}
                              onChange={handleChange}
                              placeholder="your@email.com"
                              required
                              className="bg-background"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">
                            Reason for Contact
                          </label>
                          <select
                            name="reason"
                            value={formData.reason}
                            onChange={handleChange}
                            className="w-full h-10 px-3 rounded-md bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            required
                          >
                            <option value="">Select a reason...</option>
                            <option value="collaboration">
                              Research Collaboration
                            </option>
                            <option value="press">Press Inquiry</option>
                            <option value="academic">Academic Query</option>
                            <option value="speaking">Speaking Engagement</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">Message</label>
                          <Textarea
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            placeholder="Tell me more about your inquiry..."
                            rows={6}
                            required
                            className="bg-background resize-none"
                          />
                        </div>

                        <Button
                          type="submit"
                          size="lg"
                          className="w-full"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full mr-2"
                              />
                              Sending...
                            </>
                          ) : (
                            <>
                              Send Message
                              <Send className="ml-2 w-4 h-4" />
                            </>
                          )}
                        </Button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
};

export default Contact;
