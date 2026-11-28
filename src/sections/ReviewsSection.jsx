import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  query,
  serverTimestamp,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import StarRatingSelector from "../components/StarRatingSelector";
import { HiUserCircle } from "react-icons/hi";
import { Link } from "react-router-dom";

import { deleteReviewsSection } from "../services/reviewsSectionService";
import { lazy, Suspense } from "react";
const AdminControls = lazy(() => import("../components/admin/AdminControls"));
const ReviewsSectionEditModal = lazy(() => import("../components/admin/ReviewsSectionEditModal"));

import { useFirestore } from "../context/FirestoreContext";
import rateUsImg from "../assets/imgs/rateUs.webp";

const ReviewsSection = () => {
  const { currentUser, userProfile, isAdmin, isEditor } = useAuth();
  const { siteSettings } = useFirestore();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [hasReviewed, setHasReviewed] = useState(false);
  const [fetchingUserReview, setFetchingUserReview] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Section Meta Data
  const sectionData = siteSettings?.["reviews-section"];

  const handleDeleteSection = async () => {
    if (window.confirm("Are you sure you want to hide the Reviews Section?")) {
      try {
        await deleteReviewsSection();
      } catch {
        alert("Failed to hide section");
      }
    }
  };

  // Check if current user already reviewed
  useEffect(() => {
    const checkUserReview = async () => {
      if (!currentUser) {
        setFetchingUserReview(false);
        return;
      }

      try {
        const q = query(
          collection(db, "reviews"),
          where("userId", "==", currentUser.uid),
        );

        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setHasReviewed(true);
        }
      } catch (err) {
        console.error("Error checking user review:", err);
      } finally {
        setFetchingUserReview(false);
      }
    };

    checkUserReview();
  }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser) return;

    if (rating === 0) {
      setError("Please select a star rating (1-5).");
      return;
    }

    if (!comment.trim()) {
      setError("Please write a comment about your experience.");
      return;
    }

    if (comment.length > 500) {
      setError("Comment is too long (max 500 characters).");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await addDoc(collection(db, "reviews"), {
        userId: currentUser.uid,
        userName:
          userProfile?.fullName || currentUser.displayName || "Anonymous User",
        userEmail: currentUser.email,
        userPhoto:
          userProfile?.profileImageBase64 || currentUser.photoURL || null,
        userCountry: userProfile?.country || null,
        rating,
        comment: comment.trim(),
        createdAt: serverTimestamp(),
        status: "approved",
      });

      setSuccess(true);
      setHasReviewed(true);
      setRating(0);
      setComment("");

      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      console.error("Error submitting review:", err);
      setError("Failed to submit review. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sectionData?.isActive === false && !isAdmin && !isEditor) return null;

  // Hide the entire section if the user has already reviewed (and is not an admin/editor)
  if (!isAdmin && !isEditor && hasReviewed && !fetchingUserReview) return null;

  return (
    <section className="relative py-20 bg-background1" id="reviews">
      {/* Admin Controls */}
      {(isAdmin || isEditor) && (
        <Suspense fallback={null}>
          <AdminControls
            onEdit={() => setIsEditModalOpen(true)}
            onDelete={handleDeleteSection}
          />
        </Suspense>
      )}

      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-16 px-4">
          <div
            className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-5 duration-700"
          >
            {sectionData?.badgeText !== "" && (
              <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-wider text-main uppercase bg-main/10 rounded-full">
                {sectionData?.badgeText || "Rate Our Service"}
              </span>
            )}
            <h2 className="text-3xl md:text-4xl font-bold text-foreground1 mb-4 gap-3">
              {sectionData?.heading || "Rate Your Journey"}
            </h2>
            <div className="w-24 h-1.5 bg-main rounded-full mb-6"></div>
            <p className="text-foreground2 max-w-2xl mx-auto text-lg leading-relaxed text-center">
              {sectionData?.description || "Your feedback matters! Rate your journey and share your thoughts to help us provide the best experience for you and our community."}
            </p>
          </div>
        </div>

        {/* Admin Edit Modal */}
        {(isAdmin || isEditor) && (
          <Suspense fallback={null}>
            <ReviewsSectionEditModal
              isOpen={isEditModalOpen}
              onClose={() => setIsEditModalOpen(false)}
              initialData={sectionData}
              onUpdate={() => {}} // Snapshot takes care of it
            />
          </Suspense>
        )}

        <div className="grid lg:grid-cols-12 gap-12 items-center max-w-6xl mx-auto">
          {/* Image Column */}
          <div className="hidden lg:block lg:col-span-7 animate-in fade-in slide-in-from-right-5 duration-700">
            <div className="relative group rounded-[32px] overflow-hidden shadow-lg shadow-shadow border border-border1/10 transform hover:scale-[1.02] transition-all duration-500">
              <img
                src={sectionData?.image || rateUsImg}
                alt={sectionData?.heading || "Rate Our Service"}
                loading="lazy"
                className="w-full h-auto"
              />
              
              {/* Hover Overlay for Guest Users */}
              {!currentUser && (
                <div className="absolute inset-0 bg-background1/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col items-center justify-center p-8 text-center z-10">
                  <div className="w-16 h-16 bg-main/10 rounded-full flex items-center justify-center mb-4 text-main scale-75 group-hover:scale-100 transition-transform duration-500 delay-100">
                    <HiUserCircle className="text-4xl" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground1 mb-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-75">
                    Sign In Required
                  </h3>
                  <p className="text-foreground2 mb-6 font-medium max-w-md translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-100">
                    Please sign in to share your rating and feedback with us. We value your opinion!
                  </p>
                  <Link
                    to="/signin"
                    className="bg-main text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-main/25 hover:shadow-main/40 hover:-translate-y-1 transition-all duration-300 translate-y-4 group-hover:translate-y-0 delay-150"
                  >
                    Sign In to Review
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Review Form Column */}
          <div
            className="lg:col-span-5 animate-in fade-in slide-in-from-left-5 duration-700 w-full"
          >
            <div className="bg-background2 p-6 rounded-4xl border border-border1/50 shadow-md shadow-shadow sticky top-24 overflow-hidden">
              {/* Decorative accent */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-main/5 rounded-bl-full -mr-12 -mt-12"></div>

              <h3 className="text-2xl text-center text-foreground1 mb-6 relative z-10">
                Share Your Experience
              </h3>

              {!currentUser ? (
                <div className="text-center py-6 relative z-10">
                  <div className="w-16 h-16 bg-main/10 rounded-full flex items-center justify-center mx-auto mb-4 text-main">
                    <HiUserCircle className="text-4xl" />
                  </div>
                  <p className="text-foreground2 mb-8 font-medium">
                    Please sign in to share your rating and feedback with us.
                  </p>
                  <Link
                    to="/signin"
                    className="flex items-center justify-center w-full bg-main text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-main/25 hover:shadow-main/40 hover:-translate-y-1 transition-all duration-300"
                  >
                    Sign In to Review
                  </Link>
                </div>
              ) : fetchingUserReview ? (
                <div className="py-12 flex justify-center">
                  <div className="w-8 h-8 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : hasReviewed ? (
                <div
                  className="bg-green-500/10 border border-green-500/20 p-6 rounded-2xl text-center relative z-10 animate-in zoom-in-95 duration-300"
                >
                  <div className="text-3xl mb-3">⭐</div>
                  <p className="text-green-600 dark:text-green-400 font-bold text-lg mb-2">
                    Thank You!
                  </p>
                  <p className="text-foreground2 text-sm">
                    You have already submitted a review for our services. We
                    value your feedback!
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-4 relative z-10"
                >
                  <div>
                    <label className="block text-sm font-bold text-foreground1 mb-2">
                      Star Rating
                    </label>
                    <StarRatingSelector
                      value={rating}
                      onChange={setRating}
                      size="text-2xl"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="comment"
                      className="block text-sm font-bold text-foreground1 mb-2"
                    >
                      Your Feedback
                    </label>
                    <textarea
                      id="comment"
                      rows="4"
                      maxLength="500"
                      className="w-full px-5 py-3 rounded-2xl bg-background1 border border-border1 text-foreground1 focus:ring-2 focus:ring-main focus:border-main outline-none transition-all placeholder:text-foreground2/40 resize-none shadow-inner text-sm"
                      placeholder="How was your trip? The driver? The timing?"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    ></textarea>
                    <div className="flex justify-between items-center mt-2 px-1">
                      <span
                        className={`text-[10px] font-bold ${comment.length > 450 ? "text-red-500" : "text-foreground2"}`}
                      >
                        {comment.length} / 500 characters
                      </span>
                    </div>
                  </div>

                  {error && (
                    <div
                      className="text-red-500 text-xs font-bold bg-red-50 p-3 rounded-lg border border-red-100 animate-in slide-in-from-top-2 duration-300"
                    >
                      {error}
                    </div>
                  )}

                  {success && (
                    <div
                      className="text-green-600 dark:text-green-400 text-xs font-bold bg-green-50 dark:bg-green-900/10 p-3 rounded-lg border border-green-100 dark:border-green-900/20 animate-in slide-in-from-top-2 duration-300"
                    >
                      ✓ Thank you for your review!
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-main text-white py-3.5 rounded-2xl font-extrabold text-base shadow-xl shadow-main/20 hover:shadow-main/40 flex items-center justify-center gap-2 hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {submitting ? (
                      <>
                        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Submitting...
                      </>
                    ) : (
                      "Submit Review"
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
