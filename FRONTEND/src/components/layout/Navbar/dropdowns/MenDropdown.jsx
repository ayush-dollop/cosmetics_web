function MenDropdown() {
    return (
        <div className="absolute top-full left-[532px] z-[999] max-w-[1200px] -translate-x-1/2 -translate-y-[10px] rounded-lg bg-white p-10 opacity-0 invisible shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-all duration-300 ease-[ease] group-hover:translate-y-0 group-hover:visible group-hover:opacity-100 max-[1200px]:w-[95vw] max-[1200px]:p-[30px] max-[768px]:hidden w-[68vw]">
            <div className="grid grid-cols-5 gap-[30px] max-[1200px]:grid-cols-4 max-[1200px]:gap-[25px] max-[992px]:grid-cols-3 max-[992px]:gap-5">
                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Topwear</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#tshirts" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">T-Shirts</a></li>
                        <li><a href="#casual-shirts" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Casual Shirts</a></li>
                        <li><a href="#formal-shirts" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px] font-bold">Formal Shirts</a></li>
                        <li><a href="#sweatshirts" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sweatshirts</a></li>
                        <li><a href="#sweaters" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sweaters</a></li>
                        <li><a href="#jackets" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Jackets</a></li>
                        <li><a href="#blazers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Blazers & Coats</a></li>
                        <li><a href="#suits" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Suits</a></li>
                        <li><a href="#rain-jackets" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Rain Jackets</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Indian & Festive Wear</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#kurtas" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Kurtas & Kurta Sets</a></li>
                        <li><a href="#sherwanis" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sherwanis</a></li>
                        <li><a href="#nehru-jackets" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Nehru Jackets</a></li>
                        <li><a href="#dhotis" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Dhotis</a></li>
                    </ul>
                </div>

                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Bottomwear</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#jeans" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Jeans</a></li>
                        <li><a href="#casual-trousers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Casual Trousers</a></li>
                        <li><a href="#formal-trousers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Formal Trousers</a></li>
                        <li><a href="#shorts" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Shorts</a></li>
                        <li><a href="#track-pants" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Track Pants & Joggers</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Innerwear & Sleepwear</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#briefs" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Briefs & Trunks</a></li>
                        <li><a href="#boxers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Boxers</a></li>
                        <li><a href="#vests" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Vests</a></li>
                        <li><a href="#sleepwear" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sleepwear & Loungewear</a></li>
                        <li><a href="#thermals" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Thermals</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Plus Size</h3>
                </div>

                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Footwear</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#casual-shoes" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Casual Shoes</a></li>
                        <li><a href="#sports-shoes" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sports Shoes</a></li>
                        <li><a href="#formal-shoes" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Formal Shoes</a></li>
                        <li><a href="#sneakers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sneakers</a></li>
                        <li><a href="#sandals" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sandals & Floaters</a></li>
                        <li><a href="#flip-flops" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Flip Flops</a></li>
                        <li><a href="#socks" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Socks</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Personal Care & Grooming</h3>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Sunglasses & Frames</h3>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Watches</h3>
                </div>

                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Sports & Active Wear</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#sports-shoes-active" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sports Shoes</a></li>
                        <li><a href="#sports-sandals" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sports Sandals</a></li>
                        <li><a href="#active-tshirts" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Active T-Shirts</a></li>
                        <li><a href="#track-pants-sports" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Track Pants & Shorts</a></li>
                        <li><a href="#tracksuits" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Tracksuits</a></li>
                        <li><a href="#jackets-sports" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Jackets & Sweatshirts</a></li>
                        <li><a href="#sports-accessories" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Sports Accessories</a></li>
                        <li><a href="#swimwear" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Swimwear</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Gadgets</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#smart-wearables" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Smart Wearables</a></li>
                        <li><a href="#fitness-gadgets" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Fitness Gadgets</a></li>
                        <li><a href="#headphones" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Headphones</a></li>
                        <li><a href="#speakers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Speakers</a></li>
                    </ul>
                </div>

                <div className="flex flex-col gap-5">
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Fashion Accessories</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                        <li><a href="#wallets" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Wallets</a></li>
                        <li><a href="#belts" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Belts</a></li>
                        <li><a href="#perfumes" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Perfumes & Body Mists</a></li>
                        <li><a href="#trimmers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Trimmers</a></li>
                        <li><a href="#deodorants" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Deodorants</a></li>
                        <li><a href="#ties" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Ties, Cufflinks & Pocket Squares</a></li>
                        <li><a href="#accessory-gift" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Accessory Gift Sets</a></li>
                        <li><a href="#caps" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Caps & Hats</a></li>
                        <li><a href="#mufflers" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Mufflers, Scarves & Gloves</a></li>
                        <li><a href="#phone-cases" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Phone Cases</a></li>
                        <li><a href="#rings" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Rings & Wristwear</a></li>
                        <li><a href="#helmets" className="block py-1 font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-normal text-[#282c3f] no-underline transition-all duration-200 hover:translate-x-0.5 hover:font-semibold hover:text-[#ff3f6c] max-[992px]:text-[13px]">Helmets</a></li>
                    </ul>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Bags & Backpacks</h3>
                    
                    <h3 className="mb-[10px] font-['Gilroy',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[14px] font-bold uppercase tracking-[0.5px] text-[#ff3f6c] max-[992px]:text-[13px]">Luggages & Trolleys</h3>
                </div>
            </div>
        </div>
    );
}

export default MenDropdown;
