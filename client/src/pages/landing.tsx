/div>
              <div className="text-sm text-white/60">Expert Mentors</div>
            </div>
            <div className="space-y-2" data-testid="stat-courses">
              <div className="text-3xl md:text-4xl font-bold text-gradient-brand">2K+</div>
              <div className="text-sm text-white/60">Courses</div>
            </div>
            <div className="space-y-2" data-testid="stat-certifications">
              <div className="text-3xl md:text-4xl font-bold text-gradient-brand">5K+</div>
              <div className="text-sm text-white/60">Certifications</div>
            </div>
          </div>
        </div>
      </section>

      <section id="learning-loop" className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">The EXP Learning Loop</h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              A continuous journey of learning, connecting, discovering, and proving your expertise
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <LearningLoop activeNode={activeLoopNode} setActiveNode={setActiveLoopNode} />

            <div className="glass-card rounded-2xl p-8 space-y-6">
              <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${platformColors[activeLoopNode as keyof typeof platformColors].bg}`}>
                {activeLoopNode.toUpperCase()}
              </div>
              <h3 className="text-2xl font-bold">
                {activeNodeDetails[activeLoopNode as keyof typeof activeNodeDetails].title}
              </h3>
              <ul className="space-y-3">
                {activeNodeDetails[activeLoopNode as keyof typeof activeNodeDetails].features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/80">
                    <ChevronRight className={`w-5 h-5 ${platformColors[activeLoopNode as keyof typeof platformColors].text}`} />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className={`${platformColors[activeLoopNode as keyof typeof platformColors].bg} text-white border-0`}
                data-testid={`button-explore-${activeLoopNode}`}
              >
                Explore {activeLoopNode.toUpperCase()} <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="platforms" className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Four Integrated Platforms</h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              Each platform works seamlessly together to create a complete learning ecosystem
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PLATFORMS.map((platform) => {
              const Icon = platformIcons[platform.id as keyof typeof platformIcons];
              const colors = platformColors[platform.id as keyof typeof platformColors];
              return (
                <div 
                  key={platform.id}
                  className="glass-card rounded-2xl p-6 hover:scale-105 transition-transform duration-300 cursor-pointer group"
                  data-testid={`platform-card-${platform.id}`}
                >
                  <div className={`w-16 h-16 rounded-2xl ${colors.bg} flex items-center justify-center mb-4 group-hover:shadow-lg ${colors.glow} transition-shadow`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-1 ${colors.text}`}>{platform.title}</h3>
                  <p className="text-sm font-medium text-white/80 mb-2">{platform.subtitle}</p>
                  <p className="text-xs text-white/50">{platform.description}</p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-white/40">
                    <div className={`w-2 h-2 rounded-full ${colors.bg}`} />
                    Part of Learning Loop
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Experiences</h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              Immersive, hands-on learning experiences designed for the real world
            </p>
          </div>

          <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
            {featuredExperiences.map((exp) => (
              <div 
                key={exp.id}
                className="flex-shrink-0 w-64 snap-start glass-card rounded-2xl overflow-hidden group hover:scale-105 transition-transform duration-300"
                data-testid={`experience-card-${exp.id}`}
              >
                <div className={`h-32 bg-gradient-to-br ${exp.color} flex items-center justify-center`}>
                  <exp.icon className="w-12 h-12 text-white opacity-80 group-hover:scale-110 transition-transform" />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-white">{exp.title}</h3>
                  <p className="text-sm text-white/60">{exp.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 relative" id="about">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="glass-card rounded-2xl p-8 hover:scale-[1.02] transition-transform" data-testid="card-mission">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
              <p className="text-white/70 leading-relaxed">
                To provide learners with hands-on, real-world experience across diverse industries through 
                immersive business units and expert mentorship enabling them to develop the skills, mindset, 
                and confidence needed to thrive in their careers.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-8 hover:scale-[1.02] transition-transform" data-testid="card-vision">
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center mb-6">
                <Award className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
              <p className="text-white/70 leading-relaxed">
                To become the world's most impactful experiential learning ecosystem that transforms how 
                individuals learn, grow, and contribute by uniting academia, industry, and community under 
                one platform where learning is driven by doing.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 relative">
        <div className="container mx-auto px-4 text-center">
          <div className="glass-card rounded-3xl p-12 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Your Journey?</h2>
            <p className="text-white/60 mb-8 max-w-lg mx-auto">
              Join thousands of learners transforming their careers through experiential learning
            </p>
            <Button 
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              className="bg-gradient-to-r from-blue-600 to-red-500 hover:from-blue-500 hover:to-red-400 text-white border-0 px-10 h-14 text-lg"
              data-testid="button-final-cta"
            >
              Get Started Now <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-12" data-testid="footer">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3" data-testid="footer-logo">
              <img src={logoImage} alt="EXP" className="w-10 h-10" />
              <span className="text-xl font-bold">EXP</span>
            </div>

            <nav className="flex flex-wrap justify-center gap-6 text-sm text-white/60" data-testid="footer-nav">
              <button onClick={() => scrollToSection("platforms")} className="hover:text-white transition-colors">Platforms</button>
              <button onClick={() => scrollToSection("learning-loop")} className="hover:text-white transition-colors">Learning Loop</button>
              <button onClick={() => scrollToSection("about")} className="hover:text-white transition-colors">About</button>
              <a href="/kxp/mentors" className="hover:text-white transition-colors">Mentors</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
            </nav>

            <div className="text-sm text-white/40" data-testid="footer-copyright">
              2025 EXP Education. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
