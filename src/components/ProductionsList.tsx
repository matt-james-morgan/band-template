import { showsSource, useShows, Show } from "@/hooks/useShows";

const ProductionsList = () => {
  const { data, isLoading, error } = useShows();

  if (!showsSource) {
    return (
      <section id="performances" className="container mx-auto px-5 py-16 md:py-24">
        <p className="text-xs uppercase tracking-[0.3em] text-foreground/40 font-light">
          No shows configured — add a Google Calendar or Google Sheet in bandConfig.ts.
        </p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section id="performances" className="container mx-auto px-5 py-16 md:py-24">
        <p className="text-xs uppercase tracking-[0.3em] text-foreground/40 font-light">
          Loading shows...
        </p>
      </section>
    );
  }

  if (error || !data || data.length === 0) {
    return (
      <section id="performances" className="container mx-auto px-5 py-16 md:py-24">
        <p className="text-xs uppercase tracking-[0.3em] text-foreground/40 font-light">
          {error ? "Could not load shows." : "No upcoming shows."}
        </p>
      </section>
    );
  }

  return (
    <section id="performances" className="py-24 bg-background">
      <div className="container mx-auto px-5 md:px-12">
        <p className="text-xs uppercase tracking-[0.3em] text-foreground/60 font-light mb-10 md:mb-16">
          Shows
        </p>

        <div className="w-full border-t border-foreground/10">
          {data.map((show: Show) => {
            return (
              <div
                key={show.id}
                className="group flex items-center gap-4 sm:gap-6 md:gap-12 py-5 md:py-6 border-b border-foreground/10 hover:bg-white/[0.03] transition-colors duration-200 px-2"
              >
                <div className="flex-shrink-0 w-11 sm:w-16 text-center">
                  <div className="text-xs uppercase tracking-widest text-foreground/60 font-light leading-none mb-1">
                    {show.month}
                  </div>
                  <div className="text-xl sm:text-2xl font-light text-foreground leading-none">
                    {show.day}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-base md:text-lg font-light text-foreground leading-snug sm:truncate">
                    {show.title}
                    {show.subtitle && (
                      <span className="block sm:inline text-foreground/60 sm:ml-2 text-sm font-light">
                        <span className="hidden sm:inline">— </span>
                        {show.subtitle}
                      </span>
                    )}
                  </div>
                  {show.location && (
                    <div className="text-xs uppercase tracking-widest text-foreground/60 font-light mt-1">
                      {show.location}
                      {show.time && (
                        <span className="block sm:inline sm:ml-4">{show.time}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex-shrink-0">
                  {show.ticketUrl ? (
                    <a
                      href={show.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center min-h-[44px] text-xs uppercase tracking-widest font-light border border-foreground/30 text-foreground/80 px-3 sm:px-4 hover:bg-foreground hover:text-background transition-all duration-200"
                    >
                      Tickets
                    </a>
                  ) : show.free ? (
                    <span className="text-xs uppercase tracking-widest font-light text-foreground/60 px-3 sm:px-4 py-2">
                      Free
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProductionsList;
