import { TooltipConfig } from './tooltip.model';

export const TOOLTIP_CONFIGS: { [key: string]: TooltipConfig } = {
  // My Tours - Empty State
  MY_TOURS_EMPTY: {
    id: 'my_tours_empty',
    target: '.empty-message',
    title: '🎒 Your adventure awaits!',
    message: 'You don\'t have any tours yet. Find your first adventure and start exploring!',
    position: 'bottom',
    illustration: 'backpack',
    actionButton: {
      text: 'Find My First Tour!',
      route: '/search'
    },
    duration: 10000
  },

  // My Tours - Card Explanation
  MY_TOURS_CARD: {
    id: 'my_tours_card',
    target: '.tour-card:first-child',
    title: '🗺️✨ Your adventure is ready!',
    message: 'Click on the tour to see details, the map, and instructions before you start.',
    position: 'right',
    illustration: 'map',
    duration: 8000
  },

  // Home Page - Explore Button (SAMO ZA ULOGOVANE)
  HOME_EXPLORE: {
    id: 'home_explore',
    target: '.btn-secondary',
    title: '🌄 Adventure awaits!',
    message: 'Click here to explore the most beautiful routes in the region!',
    position: 'bottom',
    illustration: 'mountain',
    actionButton: {
      text: 'Lets Go!',
      route: '/search'
    },
    duration: 5000
  },

  // Tour Search - City Input
  TOUR_SEARCH_LOCATION: {
    id: 'tour_search_location',
    target: '.city-search',
    title: '📍 Find tours near you',
    message: 'Enter a city or set a radius in kilometers to see what\'s nearby.',
    position: 'bottom',
    illustration: 'compass',
    duration: 8000
  },

  // Tour Search - Filters
  TOUR_SEARCH_FILTERS: {
    id: 'tour_search_filters',
    target: '.btn-filters',
    title: '🗺️⏱️ Refine your search',
    message: 'Filter tours by trail difficulty, duration, and more to find your perfect adventure.',
    position: 'right',
    illustration: 'map',
    duration: 8000
  },

  // ===== AVAILABLE TOURS PAGE =====
  // Available Tours - Tour Card Details
  AVAILABLE_TOURS_DETAILS: {
    id: 'available_tours_details',
    target: '.tour-card:first-child',
    title: '🌄💪 Choose wisely!',
    message: 'Pay attention to the trail difficulty and duration to prepare accordingly.',
    position: 'right',
    illustration: 'mountain',
    duration: 8000
  },

  // Available Tours - Add to Cart
  AVAILABLE_TOURS_ADD_CART: {
    id: 'available_tours_add_cart',
    target: '.tour-card:first-child .tour-actions',
    title: '🧺✨ Like the route?',
    message: 'Add it to your cart and reserve your spot for this amazing adventure!',
    position: 'left',
    illustration: 'cart',
    duration: 8000
  },

  // Bundles Section
  BUNDLES_SAVE: {
    id: 'bundles_save',
    target: '.bundle-card:first-child',
    title: '🎒💸 Save with packages!',
    message: 'We\'ve grouped the best tours for you at discounted prices. Check them out!',
    position: 'top',
    illustration: 'backpack',
    duration: 8000
  },

  // Bundle View Dialog - Savings
  BUNDLE_VIEW_SAVINGS: {
    id: 'bundle_view_savings',
    target: '.savings-badge',
    title: '💰✨ Great deal!',
    message: 'This bundle saves you money compared to buying tours individually!',
    position: 'bottom',
    illustration: 'cart',
    duration: 6000
  },

  // Digital Diaries - Create Button
  DIARIES_CREATE: {
    id: 'diaries_create',
    target: '.btn-create-diary',
    title: '📸✨ Become an Explorer author!',
    message: 'Share your impressions and photos with others after completing the tour.',
    position: 'bottom',
    illustration: 'mountain',
    duration: 8000
  },

  // ===== CHALLENGES & LEVELING =====
  CHALLENGES_XP: {
    id: 'challenges_xp',
    target: '.xp-value',
    title: '🚀🎯 Level up!',
    message: 'Every completed encounter earns you XP points. The more active you are, the higher your level!',
    position: 'bottom',
    illustration: 'compass',
    duration: 8000
  },

  CHALLENGES_UNLOCK: {
    id: 'challenges_unlock',
    target: '.status',
    title: '🔓🏆 Unlock creator mode!',
    message: 'Reach level 10 and unlock the ability to create challenges for others yourself!',
    position: 'bottom',
    illustration: 'mountain',
    duration: 8000
  },

  CHALLENGES_CREATE_FORM: {
    id: 'challenges_create_form',
    target: '.form-shell',
    title: '🎨 Create your encounter!',
    message: 'Fill in the details and choose a location on the map to create your own challenge.',
    position: 'top',
    illustration: 'map',
    duration: 8000
  },

  // Shopping Cart - Empty
  CART_EMPTY: {
    id: 'cart_empty',
    target: '.empty-cart',
    title: '🛒✨ Ready to explore?',
    message: 'Your cart is currently empty. Go back to the list and choose the adventure you like the most!',
    position: 'bottom',
    illustration: 'cart',
    actionButton: {
      text: 'Browse Tours',
      route: '/tourist/tours'
    },
    duration: 9000
  },

  // Shopping Cart - Checkout
  CART_CHECKOUT: {
    id: 'cart_checkout',
    target: '.cart-summary',
    title: '🎁✅ Almost there!',
    message: 'Enter your discount code here and complete your purchase.',
    position: 'top',
    illustration: 'cart',
    duration: 8000
  },

  // ===== MESSAGES =====
  MESSAGES_HUB: {
    id: 'messages_hub',
    target: '.messages-header',
    title: '💬📬 Communication hub',
    message: 'Have a question for the guide or want to coordinate with your team? This is your communication hub.',
    position: 'bottom',
    illustration: 'message',
    duration: 8000
  },

  MESSAGES_NEW_CONVERSATION: {
    id: 'messages_new_conversation',
    target: '.btn-new-conversation',
    title: '✉️ Start chatting!',
    message: 'Click here to start a new conversation with any user.',
    position: 'bottom',
    illustration: 'message',
    duration: 7000
  },

  MESSAGES_FILTER: {
    id: 'messages_filter',
    target: '.filter-buttons',
    title: '🔍 Filter your messages',
    message: 'Organize your conversations by filtering sent and received messages.',
    position: 'bottom',
    illustration: 'message',
    duration: 7000
  }
};