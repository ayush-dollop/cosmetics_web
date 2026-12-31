function BeautyDropdown() {
    return (
        <div className="absolute top-full left-[532px] z-[999] max-w-[1200px] -translate-x-1/2 -translate-y-[10px] rounded-lg bg-white p-10 opacity-0 invisible shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-all duration-300 ease-[ease] group-hover:translate-y-0 group-hover:visible group-hover:opacity-100 max-[1200px]:w-[95vw] max-[1200px]:p-[30px] max-[768px]:hidden w-[68vw]">
            <div className="grid grid-cols-5 gap-[30px] max-[1200px]:grid-cols-4 max-[1200px]:gap-[25px] max-[992px]:grid-cols-3 max-[992px]:gap-5">
                {/* Makeup Section */}
                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Makeup</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#lipstick" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Lipstick</a></li>
                        <li><a href="#lip-gloss" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Lip Gloss</a></li>
                        <li><a href="#lip-liner" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Lip Liner</a></li>
                        <li><a href="#mascara" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Mascara</a></li>
                        <li><a href="#eyeliner" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Eyeliner</a></li>
                        <li><a href="#kajal" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Kajal</a></li>
                        <li><a href="#eyeshadow" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Eyeshadow</a></li>
                        <li><a href="#foundation" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Foundation</a></li>
                        <li><a href="#primer" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Primer</a></li>
                        <li><a href="#concealer" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Concealer</a></li>
                        <li><a href="#compact" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Compact</a></li>
                        <li><a href="#nail-polish" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Nail Polish</a></li>
                    </ul>
                </div>

                {/* Skincare, Bath & Body Section */}
                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Skincare, Bath & Body</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#face-moisturiser" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Face Moisturiser</a></li>
                        <li><a href="#cleanser" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Cleanser</a></li>
                        <li><a href="#masks-peel" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Masks & Peel</a></li>
                        <li><a href="#sunscreen" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sunscreen</a></li>
                        <li><a href="#serum" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Serum</a></li>
                        <li><a href="#face-wash" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Face Wash</a></li>
                        <li><a href="#eye-cream" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Eye Cream</a></li>
                        <li><a href="#lip-balm" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Lip Balm</a></li>
                        <li><a href="#body-lotion" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Body Lotion</a></li>
                        <li><a href="#body-wash" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Body Wash</a></li>
                        <li><a href="#body-scrub" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Body Scrub</a></li>
                        <li><a href="#hand-cream" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hand Cream</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Baby Care</h3>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Masks</h3>
                </div>

                {/* Haircare & Fragrances Section */}
                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Haircare</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#shampoo" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Shampoo</a></li>
                        <li><a href="#conditioner" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Conditioner</a></li>
                        <li><a href="#hair-cream" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Cream</a></li>
                        <li><a href="#hair-oil" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Oil</a></li>
                        <li><a href="#hair-gel" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Gel</a></li>
                        <li><a href="#hair-color" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Color</a></li>
                        <li><a href="#hair-serum" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Serum</a></li>
                        <li><a href="#hair-accessory" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Accessory</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Fragrances</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#perfume" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Perfume</a></li>
                        <li><a href="#deodorant" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Deodorant</a></li>
                        <li><a href="#body-mist" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Body Mist</a></li>
                    </ul>
                </div>

                {/* Appliances & Men's Grooming Section */}
                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Appliances</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#hair-straightener" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Straightener</a></li>
                        <li><a href="#hair-dryer" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Dryer</a></li>
                        <li><a href="#epilator" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Epilator</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Men's Grooming</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#trimmers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Trimmers</a></li>
                        <li><a href="#beard-oil" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Beard Oil</a></li>
                        <li><a href="#hair-wax" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Hair Wax</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Beauty Gift & Makeup Set</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#beauty-gift" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Beauty Gift</a></li>
                        <li><a href="#makeup-kit" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Makeup Kit</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Premium Beauty</h3>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Wellness & Hygiene</h3>
                </div>

                {/* Top Brands Section */}
                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#00bcd4] max-[992px]:text-[13px]">Top Brands</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#lakme" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Lakme</a></li>
                        <li><a href="#maybelline" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Maybelline</a></li>
                        <li><a href="#loreal" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">LOreal</a></li>
                        <li><a href="#philips" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Philips</a></li>
                        <li><a href="#bath-body-works" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Bath & Body Works</a></li>
                        <li><a href="#the-body-shop" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">THE BODY SHOP</a></li>
                        <li><a href="#biotique" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Biotique</a></li>
                        <li><a href="#mamaearth" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Mamaearth</a></li>
                        <li><a href="#mcaffeine" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">MCaffeine</a></li>
                        <li><a href="#nivea" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Nivea</a></li>
                        <li><a href="#lotus-herbals" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Lotus Herbals</a></li>
                        <li><a href="#loreal-professionnel" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">LOreal Professionnel</a></li>
                        <li><a href="#kama-ayurveda" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">KAMA AYURVEDA</a></li>
                        <li><a href="#mac" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">M.A.C</a></li>
                        <li><a href="#forest-essentials" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Forest Essentials</a></li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default BeautyDropdown;
