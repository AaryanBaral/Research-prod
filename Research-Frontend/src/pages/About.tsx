import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Briefcase, GraduationCap, Landmark, Scale, ScrollText } from "lucide-react";
import Layout from "@/components/layout/Layout";
import researcherImage from "../../assets/Researcher.jpg";

const About = () => (
  <>
    <Helmet>
      <title>Lead Researcher | Doc Research</title>
      <meta
        name="description"
        content="Profile of Bishnu, lead researcher focused on climate resilience, policy change, and mountain communities in Nepal."
      />
    </Helmet>
    <Layout>
      <div className="min-h-screen py-8 md:py-12">
        <div className="container mx-auto px-6 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-border/60 bg-gradient-to-br from-card via-card to-primary/5 p-6 md:p-10"
          >
            <div className="grid lg:grid-cols-5 gap-8 md:gap-10">
              <div className="lg:col-span-2 space-y-6">
                <div className="relative">
                  <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-primary/20 via-transparent to-primary/10 blur-2xl" />
                  <div className="relative overflow-hidden rounded-[2rem] border border-border/60 bg-gradient-to-br from-background via-card to-primary/5 p-3 shadow-[0_24px_80px_-32px_hsl(var(--primary)/0.45)]">
                    <div className="relative aspect-square overflow-hidden rounded-[1.4rem] bg-muted/20">
                      <img
                        src={researcherImage}
                        alt="Bishnu, lead researcher"
                        className="h-full w-full object-cover object-center"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/10" />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-border/60 bg-background/70 p-4 space-y-3">
                  <h2 className="font-display text-xl text-foreground">Bishnu</h2>
                  <p className="text-sm text-muted-foreground">
                    Lead Researcher
                  </p>
                  <div className="space-y-3 pt-1">
                    <div className="flex items-start gap-3">
                      <GraduationCap className="w-4 h-4 mt-0.5 text-primary" />
                      <p className="text-sm text-muted-foreground">
                        PhD scholar funded by UKRI/ECRC, University of South Wales, UK.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <Landmark className="w-4 h-4 mt-0.5 text-primary" />
                      <p className="text-sm text-muted-foreground">
                        Master&apos;s in Cooperation and Development, University of Pavia and ESAS, Italy.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <Scale className="w-4 h-4 mt-0.5 text-primary" />
                      <p className="text-sm text-muted-foreground">
                        Practicing Pro Bono Lawyer since 2001.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <Briefcase className="w-4 h-4 mt-0.5 text-primary" />
                      <p className="text-sm text-muted-foreground">
                        20+ years in development, research, policy, and evaluation.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <ScrollText className="w-4 h-4 mt-0.5 text-primary" />
                      <p className="text-sm text-muted-foreground">
                        Author/co-author of 20+ national and international publications.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3 space-y-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-primary font-semibold">
                    Lead Researcher
                  </p>
                  <h1 className="font-display text-4xl md:text-5xl text-foreground mt-3">
                    Climate Resilience, Policy, and Mountain Communities
                  </h1>
                </div>

                <div className="space-y-5 text-muted-foreground leading-relaxed">
                  <p>
                    Bishnu is a PhD scholar funded by UKRI/ECRC at the University of South Wales, UK, focusing on climate resilience and policy change within threatened mountain communities in Nepal. He holds a master&apos;s degree in Cooperation and Development from the University of Pavia and the European School of Advanced Studies, Italy. He also holds advanced degrees in Sociology and Political Science, Law, and Education from Tribhuvan University, Nepal.
                  </p>
                  <p>
                    He was a Co-Investigator for the Arts and Humanities Research Council (AHRC) Global Challenges Research Fund (GCRF) Network Plus Project, &quot;Mobile Arts for Peace (MAP): Informing the National Curriculum and Youth Policy for Peacebuilding,&quot; which is funded for four years (July 2020 to July 2024) and led by the University of Lincoln, UK. Additionally, he has worked as a Participatory Monitoring, Evaluation, and Learning (MEL) Expert for the MAP Large Grant MEL activities in Nepal and Rwanda, from November 2022 to June 2024, for the University of Edinburgh, UK.
                  </p>
                  <p>
                    He has over twenty years of experience in development projects and consultancy, specializing in research, baseline studies, needs assessments, mid-term reviews, final evaluations, project planning and management (PPM), policy drafting, analysis, impact stories, content writing, local planning, periodic and sectoral plans, enterprise development plans, article/blog writing, and translation. He is an expert in OECD DAC monitoring and evaluation and has led and worked as team member for the evaluation of over 15 projects implemented by I/NGOs, UN Agencies, and others. He is the author and co-author of more than 20 publications on various issues at both national and international levels. He has successfully managed numerous projects funded by different donors, bilateral and multilateral agencies, INGOs, and UN agencies. Additionally, he is a practicing lawyer, serving as a Pro Bono Lawyer since 2001, and a faculty member at Mid-West University of Nepal, teaching in the master&apos;s in international Cooperation and Development (MICD) program.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  </>
);

export default About;
