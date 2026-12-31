function StudioDropdown() {
    return (
        <div className="absolute left-[-110px] top-full z-[999] my-0 w-[1005px] -translate-y-[10px] rounded-[10px] bg-white py-10 opacity-0 invisible shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-all duration-300 group-hover:translate-y-0 group-hover:visible group-hover:opacity-100 max-[768px]:hidden [margin-left:calc(-1vw+50%)]">
            <div className="mx-auto max-w-[1200px] bg-white px-10 text-center max-[1200px]:px-5">

                <div className="mb-5 flex items-center justify-center gap-[10px]">
                    <div className="relative flex h-[50px] w-[50px] items-center justify-center rounded-lg bg-[linear-gradient(135deg,#ff3f6c_0%,#ff6b9d_100%)] font-['Gilroy',-apple-system,'Segoe_UI',sans-serif] text-[32px] font-bold text-white">M</div>
                    <h2 className="font-['Gilroy',-apple-system,'Segoe_UI',sans-serif] text-[42px] font-bold text-[#282c3f] max-[992px]:text-[36px]">Studio</h2>
                </div>

                <p className="mb-[30px] font-['Gilroy',-apple-system,'Segoe_UI',sans-serif] text-[18px] font-normal text-[#94969f] max-[992px]:text-[16px]">
                    Your daily inspiration for everything fashion
                </p>

                <div className="mb-[30px] grid grid-cols-4 gap-[15px] overflow-visible rounded-lg py-[10px] max-[1200px]:grid-cols-3 max-[992px]:grid-cols-2">
                    <div className="relative h-[340px] w-[110px] overflow-hidden rounded bg-[linear-gradient(135deg,#f5f5f6_0%,#e0e0e0_100%)] shadow-[0_4px_8px_rgba(0,0,0,0.1)] transition-all duration-300 [transform:skewX(-10deg)] hover:-translate-y-[5px] hover:shadow-[0_8px_16px_rgba(0,0,0,0.15)] [&_img]:h-full [&_img]:w-[120%] [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-300 [&_img]:[transform:skewX(10deg)_scale(1.1)] [&:hover_img]:[transform:skewX(10deg)_scale(1.15)]">
                        <img 
                            src="https://images.unsplash.com/photo-1564859228273-274232fdb516?w=400&h=600&fit=crop" 
                            alt="Fashion Style 1" 
                        />
                    </div>
                    <div className="relative h-[340px] w-[110px] overflow-hidden rounded bg-[linear-gradient(135deg,#f5f5f6_0%,#e0e0e0_100%)] shadow-[0_4px_8px_rgba(0,0,0,0.1)] transition-all duration-300 [transform:skewX(-10deg)] hover:-translate-y-[5px] hover:shadow-[0_8px_16px_rgba(0,0,0,0.15)] [&_img]:h-full [&_img]:w-[120%] [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-300 [&_img]:[transform:skewX(10deg)_scale(1.1)] [&:hover_img]:[transform:skewX(10deg)_scale(1.15)]">
                        <img 
                            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400&h=600&fit=crop" 
                            alt="Fashion Style 2" 
                        />
                    </div>
                    <div className="relative h-[340px] w-[110px] overflow-hidden rounded bg-[linear-gradient(135deg,#f5f5f6_0%,#e0e0e0_100%)] shadow-[0_4px_8px_rgba(0,0,0,0.1)] transition-all duration-300 [transform:skewX(-10deg)] hover:-translate-y-[5px] hover:shadow-[0_8px_16px_rgba(0,0,0,0.15)] [&_img]:h-full [&_img]:w-[120%] [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-300 [&_img]:[transform:skewX(10deg)_scale(1.1)] [&:hover_img]:[transform:skewX(10deg)_scale(1.15)]">
                        <img 
                            src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=600&fit=crop" 
                            alt="Fashion Style 3" 
                        />
                    </div>
                    <div className="relative h-[340px] w-[110px] overflow-hidden rounded bg-[linear-gradient(135deg,#f5f5f6_0%,#e0e0e0_100%)] shadow-[0_4px_8px_rgba(0,0,0,0.1)] transition-all duration-300 [transform:skewX(-10deg)] hover:-translate-y-[5px] hover:shadow-[0_8px_16px_rgba(0,0,0,0.15)] [&_img]:h-full [&_img]:w-[120%] [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-300 [&_img]:[transform:skewX(10deg)_scale(1.1)] [&:hover_img]:[transform:skewX(10deg)_scale(1.15)]">
                        <img 
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop" 
                            alt="Fashion Style 4" 
                        />
                    </div>
                </div>

                <a href="#explore-studio" className="group/cta inline-flex items-center gap-[10px] rounded border-2 border-[#282c3f] bg-white px-10 py-[14px] font-['Gilroy',-apple-system,'Segoe_UI',sans-serif] text-[16px] font-bold uppercase tracking-[1px] text-[#282c3f] no-underline transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#282c3f] hover:text-white hover:shadow-[0_4px_12px_rgba(0,0,0,0.2)]">
                    Explore Studio
                    <span className="text-xl transition-transform duration-300 group-hover/cta:translate-x-[5px]">→</span>
                </a>
            </div>
        </div>
    );
}

export default StudioDropdown;
