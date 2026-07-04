import React, { useState } from 'react';
import { Calendar, User, ArrowRight, ShieldCheck, Newspaper } from 'lucide-react';
import { BlogPost } from '../types';

interface BlogSectionProps {
  currentLang: 'sw' | 'en';
  blogs: BlogPost[];
}

export default function BlogSection({ currentLang, blogs }: BlogSectionProps) {
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      
      {/* Title Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <div className="mx-auto h-12 w-12 bg-red-150 dark:bg-red-950/20 text-red-600 rounded-full flex items-center justify-center mb-1">
          <Newspaper size={24} />
        </div>
        <h2 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white">
          {currentLang === 'sw' ? 'Habari na Blogu za Matangazo Center' : 'Marketplace Guide & Blog'}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {currentLang === 'sw' 
            ? 'Pata habari mpya za biashara nchini Tanzania, mbinu za usalama mtandaoni na uchambuzi wa masoko ya nyumba na magari.' 
            : 'Stay updated with online trading tips in Tanzania, cybersecurity practices, and local real estate analysis.'}
        </p>
      </div>

      {selectedBlog ? (
        // Detailed Blog View
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 overflow-hidden shadow-sm max-w-4xl mx-auto p-6 space-y-6 text-left">
          <button 
            onClick={() => setSelectedBlog(null)}
            className="text-xs font-bold text-gray-400 hover:text-red-500 flex items-center gap-1.5 transition"
          >
            ← {currentLang === 'sw' ? 'Rudi kwenye makala zote' : 'Back to all articles'}
          </button>

          <img 
            src={selectedBlog.imageUrl} 
            alt={selectedBlog.titleEn} 
            className="w-full h-80 object-cover rounded-xl shadow-inner"
          />

          <div className="space-y-2">
            <h1 className="text-xl lg:text-2xl font-black text-gray-900 dark:text-white leading-tight">
              {currentLang === 'sw' ? selectedBlog.titleSw : selectedBlog.titleEn}
            </h1>
            <div className="flex items-center gap-4 text-xs text-gray-400 font-semibold pt-1">
              <span className="flex items-center gap-0.5"><User size={13} /> {selectedBlog.author}</span>
              <span className="flex items-center gap-0.5"><Calendar size={13} /> {selectedBlog.date}</span>
            </div>
          </div>

          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line font-medium">
            {currentLang === 'sw' ? selectedBlog.contentSw : selectedBlog.contentEn}
          </p>
        </div>
      ) : (
        // Grid Blog List View
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {blogs.map(post => (
            <div 
              key={post.id} 
              className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-150 dark:border-gray-750 flex flex-col hover:shadow-lg transition-all duration-300 text-left"
            >
              <div className="h-48 overflow-hidden bg-gray-100">
                <img 
                  src={post.imageUrl} 
                  alt={post.titleEn} 
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    <span className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded">GUIDE</span>
                    <span>{post.date}</span>
                  </div>
                  <h3 className="text-base font-black text-gray-800 dark:text-gray-100 leading-snug">
                    {currentLang === 'sw' ? post.titleSw : post.titleEn}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium line-clamp-2">
                    {currentLang === 'sw' ? post.excerptSw : post.excerptEn}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedBlog(post)}
                  className="text-xs font-black text-red-600 dark:text-red-400 flex items-center gap-1 hover:gap-2 transition-all self-start"
                >
                  <span>{currentLang === 'sw' ? 'Soma Makala Nzima' : 'Read Full Article'}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
