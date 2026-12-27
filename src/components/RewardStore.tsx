import React, { useState, useEffect } from "react";
import { STORE_PRODUCTS } from "../data";
import { Trophy, Gift, CheckCircle, AlertTriangle, Clock, Star } from "lucide-react";
import { UserProfile } from "../types";
import { fetchRedeemedFromFirestore, saveRedeemedToFirestore } from "../firebase";

interface RewardStoreProps {
  uid: string;
  profile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => Promise<void>;
}

export default function RewardStore({ uid, profile, onUpdateProfile }: RewardStoreProps) {
  const [redeemed, setRedeemed] = useState<any[]>([]);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchRedeemed = async () => {
    try {
      const items = await fetchRedeemedFromFirestore(uid);
      setRedeemed(items);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchRedeemed();
  }, [uid]);

  const handleRedeemProduct = async (product: any) => {
    setSuccessMsg("");
    setErrorMsg("");

    if (profile.points < product.pointsCost) {
      setErrorMsg(`You have ${profile.points} points, but ${product.name} costs ${product.pointsCost} points. Complete more daily habits to earn more!`);
      return;
    }

    try {
      // Create redemption record
      const newRedemption = {
        id: "redeem_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        productId: product.id,
        productName: product.name,
        costPoints: product.pointsCost,
        redeemedAt: new Date().toISOString()
      };

      // Subtract points and sync profile first
      const newPoints = profile.points - product.pointsCost;
      await onUpdateProfile({ points: newPoints });

      // Save redemption log
      const currentRedeemed = await fetchRedeemedFromFirestore(uid);
      const updatedRedeemed = [newRedemption, ...currentRedeemed];
      await saveRedeemedToFirestore(uid, updatedRedeemed);

      setSuccessMsg(`Congratulations! You've successfully redeemed ${product.name}. Your digital coupon or shipment confirmation is on the way! 🎉`);
      setRedeemed(updatedRedeemed);
    } catch (e) {
      setErrorMsg("Error redeeming. Please check connection!");
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Header Block */}
      <div className="text-center py-4 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light rounded-3xl border border-bloom-pink/20 relative">
        <h2 className="font-serif text-2xl font-bold text-bloom-charcoal flex items-center justify-center gap-1.5">
          <Gift className="w-5 h-5 text-bloom-pink-dark" /> BloomHer Reward Store
        </h2>
        <p className="text-xs text-bloom-charcoal/60 mt-0.5">Redeem your hard-earned habit points for premium toxin-free wellness goods.</p>
        
        {/* Floating balance display */}
        <div className="mt-4 bg-white/80 backdrop-blur-md px-4 py-2 border border-bloom-pink/20 rounded-full inline-flex items-center gap-2 shadow-xs">
          <Trophy className="w-4 h-4 text-bloom-pink-dark" />
          <span className="text-xs font-bold text-bloom-charcoal">Balance: {profile.points} pts</span>
        </div>
      </div>

      {/* Success/Error Alerts */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-800 text-xs font-medium leading-relaxed flex gap-2 items-start animate-fadeIn">
          <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
          <p>{successMsg}</p>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-rose-800 text-xs font-medium leading-relaxed flex gap-2 items-start animate-fadeIn">
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Products Grid */}
      <div className="space-y-4">
        <h3 className="font-serif text-base font-bold text-bloom-charcoal border-b border-bloom-purple-light pb-2">
          Available Rewards
        </h3>

        <div className="grid grid-cols-2 gap-4">
          {STORE_PRODUCTS.map(product => {
            const canAfford = profile.points >= product.pointsCost;
            return (
              <div key={product.id} className="bg-white rounded-3xl border border-bloom-purple-light overflow-hidden shadow-xs hover:border-bloom-pink/40 transition-all duration-300 flex flex-col">
                <div className="h-28 overflow-hidden relative border-b border-bloom-purple-light">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-md border border-bloom-pink/40 text-[9px] font-black px-2.5 py-1 rounded-full text-bloom-pink-dark shadow-xs flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 text-bloom-pink-dark fill-bloom-pink-dark" /> {product.pointsCost} pts
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <h4 className="text-xs font-bold text-bloom-charcoal leading-tight truncate">{product.name}</h4>
                    <p className="text-[10px] text-bloom-charcoal/50 leading-relaxed mt-0.5 max-h-12 overflow-hidden">
                      {product.desc}
                    </p>
                  </div>

                  <button
                    onClick={() => handleRedeemProduct(product)}
                    className={`w-full py-2 rounded-xl text-[10px] font-bold shadow-xs active:scale-95 transition-all cursor-pointer ${
                      canAfford
                        ? "bg-bloom-pink-dark text-white hover:bg-opacity-90"
                        : "bg-bloom-purple-light/50 border border-bloom-purple/30 text-bloom-charcoal/40 cursor-pointer hover:bg-bloom-pink-light/30"
                    }`}
                  >
                    Redeem Product
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Redemption history directory */}
      {redeemed.length > 0 && (
        <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-3">
          <h4 className="text-xs font-bold uppercase text-bloom-charcoal/60 tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-bloom-purple-dark" /> Past Redemptions
          </h4>
          <div className="space-y-2">
            {redeemed.map(item => (
              <div key={item.id} className="flex justify-between items-center p-3.5 bg-bloom-lavender-light/30 rounded-2xl border border-bloom-purple-light/40 text-xs">
                <div>
                  <span className="font-semibold text-bloom-charcoal block">{item.productName}</span>
                  <span className="text-[10px] text-bloom-charcoal/40">
                    Redeemed on {new Date(item.redeemedAt).toLocaleDateString()}
                  </span>
                </div>
                <span className="font-bold text-bloom-pink-dark">-{item.costPoints} pts</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
