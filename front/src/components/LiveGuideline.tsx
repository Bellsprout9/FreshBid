import React from 'react';

const LiveGuideline: React.FC = () => {
  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">경매는 이렇게 진행돼요!</h2>
          <p className="text-gray-600 text-lg">간단한 5단계로 신선한 농산물을 경매해보세요</p>
        </div>

        <div className="relative">
          {/* 세로 연결선 */}
          <div className="absolute left-1/2 top-0 bottom-[-50px] w-0.5 bg-green-500 transform -translate-x-1/2 hidden md:block"></div>
          
          <div className="space-y-12">
            {/* Step 1: 라이브 참여 */}
            <div className="relative">
              <div className="absolute left-1/2 top-4 w-4 h-4 bg-green-500 rounded-full transform -translate-x-1/2 z-10 hidden md:block"></div>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 md:text-right"></div>
                <div className="flex-1 text-center md:text-left">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500 text-white rounded-full font-bold text-lg mb-4">
                    1
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">라이브 참여</h3>
                  <div className="flex flex-col md:items-start items-center">
                    <div className="flex-shrink-0 mb-3">
                      <img 
                        src="/guideline/LiveClick.png" 
                        alt="라이브 참여"
                        className="w-32 h-32 object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-600">원하는 라이브에 참여합니다.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

                         {/* Step 2: 경매 입찰 */}
             <div className="relative">
               <div className="absolute left-1/2 top-3 w-4 h-4 bg-green-500 rounded-full transform -translate-x-1/2 z-10 hidden md:block"></div>
                              <div className="flex flex-col md:flex-row-reverse items-center gap-8">
                 <div className="flex-1"></div>
                 <div className="flex-1 text-center md:text-right md:pr-2">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500 text-white rounded-full font-bold text-lg mb-4">
                    2
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">경매 입찰</h3>
                  <p className="text-gray-600 text-sm mb-4">FreshBid만의 두 가지 입찰 방법으로 경매에 참여합니다.</p>
                  <div className="space-y-2">
                    <div className="flex justify-start p-4 bg-gray-50 rounded-lg w-64 ml-auto">
                      <div className="flex items-center space-x-1">
                        <img 
                          src="/guideline/AuctionClick.png" 
                          alt="수동 입찰"
                          className="w-12 h-12 object-contain"
                        />
                        <div className="text-left">
                          <h4 className="font-semibold text-gray-900 text-sm">수동 입찰</h4>
                          <p className="text-xs text-gray-600">클릭으로 간편하게 입찰</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-start p-4 bg-gray-50 rounded-lg w-64 ml-auto">
                      <div className="flex items-center space-x-1">
                        <img 
                          src="/guideline/AIAuction.png" 
                          alt="AI 수신호 입찰"
                          className="w-12 h-12 object-contain"
                        />
                        <div className="text-left">
                          <h4 className="font-semibold text-gray-900 text-sm">AI 수신호 입찰</h4>
                          <p className="text-xs text-gray-600">손으로 표시만 하면 자동으로 입찰</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: 낙찰 */}
            <div className="relative">
              <div className="absolute left-1/2 top-4 w-4 h-4 bg-green-500 rounded-full transform -translate-x-1/2 z-10 hidden md:block"></div>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 md:text-right"></div>
                <div className="flex-1 text-center md:text-left">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500 text-white rounded-full font-bold text-lg mb-4">
                    3
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">낙찰</h3>
                  <div className="flex flex-col md:items-start items-center">
                    <div className="flex-shrink-0 mb-3">
                      <img 
                        src="/guideline/Alarm.png" 
                        alt="낙찰"
                        className="w-24 h-24 object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-600">낙찰 확정 시 즉시 알림하며,</p>
                      <p className="text-gray-600">물품은 자동으로 장바구니로 이동합니다.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Step 4: 결제 */}
             <div className="relative">
               <div className="absolute left-1/2 top-4 w-4 h-4 bg-green-500 rounded-full transform -translate-x-1/2 z-10 hidden md:block"></div>
                              <div className="flex flex-col md:flex-row-reverse items-center gap-8">
                 <div className="flex-1"></div>
                 <div className="flex-1 text-center md:text-right md:pr-2">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500 text-white rounded-full font-bold text-lg mb-4">
                    4
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">결제</h3>
                  <div className="flex flex-col md:items-end items-center">
                    <div className="flex-shrink-0 mb-3">
                      <img 
                        src="/guideline/Pay.png" 
                        alt="결제"
                        className="w-24 h-24 object-contain"
                      />
                    </div>
                  <p className="text-gray-600 text-sm mb-4">마이페이지에서 낙찰받은 물품 결제가 가능합니다.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 5: 상품 수령 */}
            <div className="relative">
              <div className="absolute left-1/2 top-4 w-4 h-4 bg-green-500 rounded-full transform -translate-x-1/2 z-10 hidden md:block"></div>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 md:text-right"></div>
                <div className="flex-1 text-center md:text-left">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-500 text-white rounded-full font-bold text-lg mb-4">
                    5
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">상품 수령</h3>
                  <div className="flex flex-col md:items-start items-center">
                    <div className="flex-shrink-0 mb-3">
                      <img 
                        src="/guideline/Deliever.png" 
                        alt="상품 수령"
                        className="w-24 h-24 object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-600">지정된 배송날짜에 신선한 농산물을 받아보실 수 있습니다.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 마지막 연결점 */}
          <div className="absolute left-1/2 bottom-[-50px] w-4 h-4 bg-green-500 rounded-full transform -translate-x-1/2 hidden md:block"></div>
        </div>
      </div>
    </section>
  );
};

export default LiveGuideline;
