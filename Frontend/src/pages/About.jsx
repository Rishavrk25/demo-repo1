import React from 'react'
import Icons from "../data/Icons";

const About = () => {
  return (
    <div>
            {/* About Hero */}
            <div className="bg-orange-50 py-12 sm:py-14 md:py-16 text-center px-4 animate-fadeIn">
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-gray-900 mb-3 sm:mb-4 animate-fadeInDown">Our Handmade Journey</h1>
              <p className="text-gray-600 max-w-2xl mx-auto text-base sm:text-lg animate-fadeInUp delay-100">Crafting beautiful handmade decorations with love, tradition, and artistry since 2015.</p>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 md:py-16">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 md:gap-12 items-center mb-12 sm:mb-16 md:mb-20">
                <div className="animate-fadeInLeft">
                  <img 
                    src="/images/image1.jpeg" 
                    alt="Handmade Decorations" 
                    className="rounded-2xl shadow-xl w-full h-64 sm:h-80 md:h-[400px] object-cover hover:shadow-2xl transition-shadow duration-500"
                  />
                </div>
                <div className="animate-fadeInRight delay-200">
                  <div className="flex items-center gap-2 mb-3 sm:mb-4">
                    <span className="w-10 sm:w-12 h-1 bg-pink-600 rounded-full"></span>
                    <span className="text-pink-600 font-bold uppercase tracking-widest text-xs sm:text-sm">Our Mission</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-gray-900 mb-4 sm:mb-6">Tradition in Every Creation</h2>
                  <p className="text-gray-600 leading-relaxed mb-4 sm:mb-6 text-sm sm:text-base">
                    At <strong>Priyanka's Collection</strong>, we believe that every home deserves to be adorned with beauty and tradition. Each piece in our collection is handcrafted with the same care and attention that has been passed down through generations of artisans.
                  </p>
                  <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                    From vibrant torans that welcome prosperity to elegant bandhanwars that add grace, from aromatic scented candles to thoughtful gift hampers – every item is created with love, using traditional techniques and premium materials to bring warmth and beauty to your sacred spaces.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="p-8 bg-white rounded-2xl shadow-sm border border-orange-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 animate-fadeInUp delay-100">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6 text-orange-600 animate-float">
                    <Icons.Star className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif text-xl font-bold mb-3">Premium Quality</h3>
                  <p className="text-gray-500">Only the finest materials and traditional techniques to create lasting beauty for your home.</p>
                </div>
                <div className="p-8 bg-white rounded-2xl shadow-sm border border-pink-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 animate-fadeInUp delay-200">
                  <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6 text-pink-600 animate-float" style={{ animationDelay: '1s' }}>
                    <Icons.Heart className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif text-xl font-bold mb-3">Handmade with Love</h3>
                  <p className="text-gray-500">Every toran, bandhanwar, and gift item is carefully handcrafted by skilled artisans with passion and dedication.</p>
                </div>
                <div className="p-8 bg-white rounded-2xl shadow-sm border border-blue-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 animate-fadeInUp delay-300">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600 animate-float" style={{ animationDelay: '2s' }}>
                    <Icons.Sparkles className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif text-xl font-bold mb-3">Traditional Artistry</h3>
                  <p className="text-gray-500">Designs inspired by Indian heritage and culture, bringing timeless elegance to modern homes.</p>
                </div>
              </div>
            </div>
          </div>
  )
}

export default About