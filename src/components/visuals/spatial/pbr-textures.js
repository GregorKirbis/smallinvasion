/**
 * SMALLINVASION — Phase 3B Procedural 2D Canvas PBR Texture Generator
 * Generates paired albedo (map), tangent-space normalMap, roughnessMap, and emissiveMap
 * for Matte-Carbon hull weave, Ceramic TPS tiles, Brushed Titanium, Regenerative Nozzle Alloy,
 * Basalt Launchpad Concrete, and 512x512 SI-01 // CREW Mission Emblem.
 */

const MASCOT_PATHS = Object.freeze({
  body:
    'M55.813 83.163 C57.193 83.727 58.687 83.731 60.132 84.072 C59.386 84.123 58.641 84.174 57.897 84.225 ' +
    'C56.981 84.584 56.006 84.534 55.061 84.573 C52.399 84.681 49.737 84.619 47.076 84.640 C46.724 84.640 ' +
    '46.395 84.571 46.059 84.517 C45.825 84.493 45.594 84.438 45.364 84.389 C45.109 84.332 44.957 84.214 ' +
    '45.185 83.950 C45.666 83.520 46.280 83.487 46.871 83.437 C47.630 83.375 48.385 83.268 49.143 83.186 ' +
    'C50.079 82.677 50.294 82.038 49.862 80.947 C49.424 79.846 48.744 78.891 48.006 77.974 C47.245 77.029 ' +
    '46.489 76.084 45.729 75.138 C45.678 75.073 45.745 75.151 45.698 75.087 C45.693 75.120 45.709 75.149 ' +
    '45.714 75.187 C45.854 76.073 45.542 76.918 45.505 77.789 C45.436 79.456 45.727 81.100 45.745 82.756 ' +
    'C45.743 82.867 45.743 82.980 45.748 83.093 C45.712 83.434 45.632 83.751 45.270 83.902 C45.048 84.001 ' +
    '44.933 84.364 44.613 84.206 C44.279 84.042 44.121 83.749 44.125 83.375 C44.121 83.192 44.149 83.005 ' +
    '44.086 82.825 C43.983 82.465 44.068 82.100 44.068 81.737 C44.060 78.652 44.060 75.567 44.064 72.483 ' +
    'C44.064 72.119 44.004 71.724 44.247 71.421 C45.212 70.224 45.193 68.782 45.267 67.371 C45.317 66.378 ' +
    '45.288 65.382 45.273 64.389 C45.267 63.960 45.202 63.535 45.007 63.147 C44.837 62.807 44.594 62.532 ' +
    '44.186 62.503 C43.750 62.473 43.449 62.712 43.242 63.063 C42.836 63.749 42.771 64.523 42.723 65.294 ' +
    'C42.417 70.138 42.478 74.984 42.476 79.835 C42.476 80.870 42.489 81.904 42.454 82.939 C42.471 83.057 ' +
    '42.429 83.163 42.394 83.270 C42.360 83.386 42.345 83.509 42.304 83.618 C42.146 84.039 41.872 84.357 ' +
    '41.404 84.412 C40.926 84.471 40.565 84.245 40.332 83.829 C40.205 83.601 40.093 83.366 40.072 83.101 ' +
    'C40.002 79.753 40.058 76.405 40.042 73.057 C40.037 72.631 40.043 72.203 39.889 71.795 C39.779 71.498 ' +
    '39.623 71.220 39.257 71.229 C38.885 71.236 38.745 71.533 38.677 71.837 C38.509 72.580 38.565 73.332 ' +
    '38.618 74.081 C38.778 76.250 38.677 78.420 38.675 80.592 C38.675 80.812 38.612 81.033 38.547 81.247 ' +
    'C38.423 81.659 38.186 81.997 37.711 82.002 C37.221 82.010 36.930 81.697 36.812 81.244 C36.708 80.851 ' +
    '36.634 80.453 36.631 80.045 C36.624 77.566 36.542 75.088 36.659 72.616 C36.754 70.587 36.706 68.559 ' +
    '36.749 66.534 C36.766 65.816 36.643 65.116 36.422 64.437 C36.214 63.804 35.861 63.287 35.119 63.247 ' +
    'C34.374 63.210 33.915 63.654 33.618 64.285 C33.312 64.939 33.263 65.646 33.205 66.360 C33.008 68.834 ' +
    '33.233 71.303 33.222 73.774 C33.220 74.509 33.138 75.232 33.063 75.958 C32.972 76.854 32.524 77.286 ' +
    '31.780 77.304 C31.292 77.316 30.923 77.129 30.671 76.699 C30.408 76.246 30.301 75.758 30.296 75.242 ' +
    'C30.287 74.431 30.296 73.620 30.291 72.807 C30.287 72.338 30.238 71.872 30.060 71.434 C29.889 71.006 ' +
    '29.594 70.708 29.098 70.734 C28.608 70.763 28.343 71.083 28.204 71.522 C28.083 71.896 28.098 72.284 ' +
    '28.098 72.671 C28.088 76.101 28.110 79.529 28.086 82.961 C28.098 83.114 28.088 83.268 28.096 83.423 ' +
    'C28.043 84.381 27.900 84.625 27.338 84.623 C26.581 84.615 25.953 84.250 26.030 83.420 C26.038 83.264 ' +
    '26.025 83.107 26.038 82.954 C26.016 78.963 26.033 74.968 26.025 70.976 C26.025 70.694 26.042 70.406 ' +
    '25.987 70.130 C25.941 69.903 25.869 69.670 25.593 69.661 C25.324 69.655 25.218 69.871 25.146 70.091 ' +
    'C25.035 70.425 25.051 70.771 25.051 71.115 C25.049 74.621 25.049 78.126 25.051 81.633 C25.051 82.039 ' +
    '25.049 82.444 24.967 82.843 C24.951 83.013 24.934 83.184 24.939 83.355 C24.975 84.164 24.975 84.164 ' +
    '24.075 84.381 C23.386 84.453 23.133 83.948 22.863 83.465 C22.775 83.268 22.813 83.058 22.785 82.853 ' +
    'C22.681 78.491 22.760 74.128 22.741 69.765 C22.738 68.950 22.604 68.150 22.573 67.339 C22.561 67.035 ' +
    '22.471 66.737 22.328 66.464 C21.952 65.744 21.229 65.705 20.800 66.395 C20.380 67.077 20.340 67.863 ' +
    '20.310 68.630 C20.270 69.785 20.270 70.944 20.310 72.100 C20.334 72.819 20.102 73.391 19.656 73.934 ' +
    'C18.626 75.190 17.644 76.481 16.674 77.784 C16.032 78.648 15.431 79.549 15.107 80.590 C14.859 81.386 ' +
    '14.777 82.186 15.364 82.899 C15.905 83.261 16.521 83.136 17.111 83.173 C18.300 83.140 19.459 83.525 ' +
    '20.651 83.420 C20.873 83.399 21.055 83.489 21.079 83.740 C21.101 83.974 20.990 84.128 20.745 84.155 ' +
    'C20.492 84.183 20.336 84.405 20.096 84.458 C18.696 84.658 17.297 84.554 15.895 84.515 C15.390 84.503 ' +
    '14.888 84.517 14.402 84.690 C14.063 84.635 13.721 84.621 13.378 84.633 C11.546 84.698 9.715 84.533 ' +
    '7.884 84.493 C7.559 84.485 7.193 84.536 6.946 84.220 C6.405 84.160 5.861 84.104 5.320 84.042 ' +
    'C6.453 83.680 7.689 83.759 8.788 83.249 C8.985 83.119 9.204 83.058 9.430 83.013 L9.410 83.039 ' +
    'C10.862 82.103 11.673 80.626 12.605 79.251 C13.507 77.926 14.388 76.586 15.330 75.288 C15.815 74.620 ' +
    '16.025 73.926 15.836 73.117 C15.774 72.860 15.792 72.594 15.794 72.329 C15.796 69.610 15.587 66.902 ' +
    '15.335 64.197 C15.277 63.594 15.212 62.986 15.184 62.380 C15.150 61.651 14.880 61.086 14.215 60.743 ' +
    'C14.143 60.705 14.085 60.642 14.013 60.608 C13.676 60.450 13.366 59.942 13.035 60.180 C12.736 60.390 ' +
    '12.998 60.897 13.044 61.269 C13.184 62.396 13.385 63.517 13.349 64.659 C13.327 65.361 13.150 66.022 ' +
    '12.768 66.615 C12.642 66.809 12.467 66.976 12.209 66.855 C11.947 66.735 11.974 66.510 12.053 66.280 ' +
    'C12.438 65.203 12.240 64.157 11.850 63.131 C11.228 61.474 10.382 59.919 9.571 58.352 C9.196 57.626 ' +
    '9.032 56.872 8.978 56.080 C8.870 54.561 8.656 53.058 8.540 51.542 C8.509 51.151 8.552 50.829 ' +
    '8.802 50.523 C9.615 49.521 10.091 48.382 10.242 47.093 C10.332 46.335 10.142 45.721 9.497 45.294 ' +
    'C8.874 44.882 8.247 44.871 7.633 45.345 C7.307 45.596 7.036 45.559 6.871 45.145 C6.956 44.264 ' +
    '7.499 43.774 8.357 43.688 C10.451 43.478 11.788 45.264 11.883 46.923 C11.897 47.166 11.907 47.412 ' +
    '11.887 47.654 C11.829 48.457 12.041 49.179 12.490 49.838 C12.779 50.261 12.984 50.724 13.116 51.221 ' +
    'C13.179 51.460 13.246 51.703 12.994 51.880 C12.750 52.048 12.592 51.851 12.416 51.739 C12.262 51.641 ' +
    '12.118 51.525 12.029 51.450 C12.276 51.616 12.549 51.855 12.895 52.011 C13.228 52.160 13.491 52.449 ' +
    '13.361 52.878 C13.236 53.284 12.928 53.444 12.512 53.407 C12.348 53.393 12.192 53.346 12.036 53.300 ' +
    'C11.339 53.099 11.286 53.140 11.282 53.890 C11.279 54.134 11.284 54.377 11.289 54.619 C11.303 55.351 ' +
    '11.604 55.888 12.269 56.246 C12.895 56.580 13.493 56.964 14.092 57.345 C14.260 57.450 14.448 57.598 ' +
    '14.653 57.460 C14.850 57.325 14.799 57.097 14.775 56.897 C14.494 54.624 14.212 52.350 13.907 50.077 ' +
    'C13.099 44.063 11.885 38.117 10.855 32.141 C10.485 29.987 10.273 27.807 9.815 25.665 C9.737 25.308 ' +
    '9.697 24.944 9.482 24.633 C9.324 22.914 8.997 21.220 8.622 19.542 C8.350 18.311 7.463 17.757 ' +
    '6.288 17.933 C4.864 18.143 3.921 19.095 3.945 20.293 C3.967 21.234 4.796 21.734 5.659 21.334 ' +
    'C5.929 21.209 6.243 20.831 6.480 21.288 C6.688 21.691 6.335 21.968 6.032 22.172 C4.784 23.008 ' +
    '3.125 22.377 2.664 20.902 C2.000 18.768 3.747 16.325 6.051 16.161 C7.424 16.063 8.653 16.420 ' +
    '9.756 17.251 C10.281 17.647 10.634 18.145 10.862 18.747 C11.317 19.947 11.466 21.222 11.745 22.314 ' +
    'C12.502 17.921 13.236 13.364 15.181 9.118 C15.796 7.769 16.516 6.477 17.261 5.196 C17.383 4.986 ' +
    '17.523 4.785 17.609 4.557 C17.667 4.241 17.865 4.003 18.062 3.765 C18.093 3.712 18.126 3.661 ' +
    '18.160 3.606 C18.278 3.406 18.432 3.243 18.651 3.149 C19.305 2.979 19.387 3.074 19.284 3.882 ' +
    'C19.243 4.145 19.119 4.369 18.946 4.567 C18.290 5.487 18.014 6.571 17.639 7.609 C17.331 8.461 ' +
    '17.100 9.337 16.953 10.233 C16.633 10.589 16.598 11.055 16.553 11.483 C16.391 13.069 16.321 14.665 ' +
    '16.163 16.251 C16.131 16.583 15.980 16.923 16.122 17.270 C16.475 16.991 16.696 16.297 16.622 15.713 ' +
    'C16.497 14.711 16.620 14.508 17.607 14.181 C17.979 14.058 18.138 13.759 18.288 13.446 C18.833 12.282 ' +
    '19.524 11.210 20.326 10.210 C20.531 9.954 20.765 9.729 21.000 9.508 C21.147 9.370 21.304 9.204 ' +
    '21.528 9.344 C21.743 9.474 21.721 9.683 21.668 9.887 C21.453 10.692 21.336 11.518 21.142 12.327 ' +
    'C21.098 12.501 21.041 12.680 21.110 12.914 C21.354 12.764 21.371 12.501 21.485 12.311 C21.678 11.989 ' +
    '21.878 11.694 22.305 11.673 C22.604 11.656 22.790 11.479 22.882 11.208 C23.298 10.008 23.651 8.790 ' +
    '24.027 7.579 C24.085 7.396 23.991 7.217 24.036 7.036 C24.081 6.923 24.143 6.817 24.184 6.702 ' +
    'C24.371 6.220 24.770 5.852 24.905 5.333 C24.963 5.120 25.046 4.919 25.014 4.690 C25.016 4.593 ' +
    '25.064 4.509 25.092 4.418 C25.184 4.147 25.294 3.888 25.496 3.678 C25.754 3.411 25.900 3.074 ' +
    '26.085 2.760 C26.218 2.536 26.335 2.247 26.672 2.352 C27.036 2.468 26.975 2.791 26.937 3.069 ' +
    'C26.860 3.630 26.718 4.182 26.716 4.753 C26.206 6.875 26.353 9.060 26.062 11.216 C26.271 11.226 ' +
    '26.237 11.096 26.259 11.017 C26.286 10.919 26.273 10.815 26.290 10.716 C26.385 10.152 26.708 9.904 ' +
    '27.293 9.979 C27.560 10.014 27.720 9.920 27.821 9.689 C27.896 9.522 27.951 9.349 27.997 9.171 ' +
    'C28.360 7.715 28.874 6.313 29.523 4.956 C29.626 4.747 29.754 4.501 29.661 4.235 C29.656 4.099 ' +
    '29.729 3.987 29.774 3.868 C30.207 3.547 30.376 3.082 30.479 2.577 C30.543 2.499 30.610 2.424 ' +
    '30.674 2.344 C30.817 2.155 30.988 2.012 31.239 2.131 C31.483 2.250 31.479 2.489 31.454 2.712 ' +
    'C31.397 3.233 31.204 3.733 31.233 4.268 C31.113 4.828 30.798 5.362 30.947 5.955 C31.054 6.366 ' +
    '31.019 6.755 30.913 7.147 C31.036 8.245 30.779 9.365 31.116 10.440 C31.212 10.490 31.274 10.438 ' +
    '31.303 10.356 C31.515 9.779 31.967 9.749 32.450 9.897 C32.715 9.979 32.900 10.032 33.042 9.725 ' +
    'C33.203 9.376 33.527 9.304 33.867 9.360 C34.403 9.445 34.528 9.173 34.563 8.708 C34.623 7.991 ' +
    '34.595 7.285 34.475 6.578 C34.499 6.321 34.486 6.054 34.694 5.854 C35.063 5.573 35.225 5.934 ' +
    '35.352 6.128 C36.408 7.724 37.395 9.360 38.081 11.159 C38.169 11.392 38.233 11.809 38.498 11.741 ' +
    'C38.803 11.663 38.589 11.284 38.569 11.046 C38.464 9.725 38.079 8.441 38.071 7.106 C38.070 6.817 ' +
    '37.920 6.534 37.803 6.261 C37.760 6.176 37.697 6.101 37.667 6.010 C37.536 4.956 37.216 3.954 ' +
    '36.853 2.964 C36.754 2.698 36.586 2.405 36.930 2.210 C37.299 2.000 37.480 2.302 37.650 2.556 ' +
    'C37.901 2.925 38.130 3.309 38.435 3.638 C38.656 3.827 38.747 4.083 38.798 4.361 C38.784 4.602 ' +
    '38.933 4.780 39.043 4.970 C39.255 5.561 39.709 6.017 39.920 6.608 C39.976 6.773 40.101 6.905 ' +
    '40.154 7.073 C40.954 8.661 41.814 10.224 42.439 11.895 C42.880 13.073 43.348 14.239 43.779 15.421 ' +
    'C43.827 15.554 43.882 15.684 43.939 15.813 C44.000 15.940 44.045 16.125 44.211 16.100 C44.428 16.068 ' +
    '44.392 15.856 44.377 15.704 C44.291 14.898 44.270 14.089 44.178 13.282 C44.029 11.981 43.877 10.679 ' +
    '43.824 9.370 C43.745 9.263 43.751 9.142 43.764 9.019 C43.775 8.835 43.766 8.655 43.699 8.482 ' +
    'C43.598 8.300 43.701 8.112 43.688 7.924 C43.689 7.861 43.692 7.797 43.695 7.732 C43.711 7.540 ' +
    '43.654 7.335 43.805 7.168 C43.898 7.106 43.995 7.106 44.092 7.150 C44.207 7.225 44.247 7.353 ' +
    '44.311 7.466 C44.663 8.254 45.127 8.977 45.567 9.722 C46.205 10.803 46.672 11.979 46.957 13.209 ' +
    'C47.044 13.589 47.121 13.837 47.602 13.817 C48.064 13.800 48.546 14.684 48.388 15.309 C48.047 16.636 ' +
    '48.727 17.755 49.039 18.948 C49.055 19.004 49.114 19.042 49.191 19.063 C49.427 18.971 49.325 18.763 ' +
    '49.312 18.604 C49.184 17.270 48.933 15.958 48.664 14.648 C48.210 12.401 47.585 10.200 46.816 8.038 ' +
    'C46.779 7.938 46.724 7.861 46.654 7.786 C46.589 7.728 46.547 7.653 46.505 7.575 C46.410 7.435 ' +
    '46.484 7.261 46.410 7.116 C46.359 7.058 46.296 7.011 46.251 6.948 C46.180 6.855 46.147 6.749 ' +
    '46.140 6.636 C46.176 6.382 46.100 6.167 45.909 5.991 C45.827 5.946 45.770 5.879 45.731 5.798 ' +
    'C45.602 5.162 45.105 4.714 44.878 4.127 C44.820 3.977 44.728 3.840 44.663 3.690 C44.565 3.458 ' +
    '44.476 3.219 44.755 3.049 C44.995 2.903 45.185 3.040 45.344 3.210 C45.815 3.714 46.251 4.261 ' +
    '46.589 4.851 C46.996 5.558 47.499 6.191 47.920 6.880 C48.118 7.076 47.936 7.450 48.259 7.588 ' +
    'C48.361 7.657 48.405 7.766 48.458 7.869 C48.506 7.944 48.554 8.017 48.590 8.097 C48.670 8.743 ' +
    '48.872 9.327 49.394 9.758 C49.439 9.829 49.484 9.901 49.531 9.971 C49.657 10.184 49.718 10.421 ' +
    '49.782 10.655 C49.855 10.948 50.028 11.183 50.210 11.413 C50.514 13.058 51.365 14.507 51.848 16.085 ' +
    'C52.486 17.710 52.963 19.382 53.367 21.076 C53.594 22.021 53.813 22.969 54.042 24.017 C54.188 23.341 ' +
    '54.332 22.754 54.405 22.157 C54.561 20.821 54.969 19.552 55.417 18.296 C55.731 17.411 56.539 17.047 ' +
    '57.333 16.689 C57.873 16.445 58.456 16.329 59.003 16.111 C59.273 16.145 59.542 16.149 59.810 16.093 ' +
    'C60.013 16.088 60.215 16.100 60.417 16.130 C60.485 16.145 60.552 16.163 60.619 16.183 C62.000 17.063 ' +
    '63.208 18.081 63.467 19.837 C63.500 20.059 63.520 20.275 63.478 20.497 C63.346 20.736 63.289 21.007 ' +
    '63.169 21.252 C62.700 21.809 62.180 22.283 61.416 22.427 C60.814 22.538 59.852 22.193 59.533 21.697 ' +
    'C59.422 21.524 59.384 21.361 59.529 21.200 C59.658 21.058 59.814 21.066 59.973 21.151 C60.026 21.180 ' +
    '60.075 21.213 60.130 21.244 C60.606 21.523 61.096 21.592 61.550 21.228 C62.011 20.859 62.101 20.352 ' +
    '61.976 19.796 C61.622 18.220 59.516 17.356 58.167 18.231 C57.665 18.558 57.464 19.055 57.364 19.609 ' +
    'C57.132 20.890 57.092 22.191 56.980 23.482 C56.806 25.461 56.638 27.441 56.532 29.425 C56.447 30.963 ' +
    '56.353 32.499 56.248 34.037 C56.128 35.815 55.971 37.592 55.818 39.369 C55.664 41.146 55.510 42.924 ' +
    '55.397 44.704 C55.283 46.505 55.132 48.302 54.974 50.100 C54.815 51.876 54.697 53.656 54.547 55.433 ' +
    'C54.498 56.017 54.377 56.599 54.412 57.190 C54.442 57.665 54.536 57.739 54.902 57.495 C55.542 57.065 ' +
    '56.166 56.614 56.785 56.150 C57.079 55.929 57.178 55.607 57.230 55.250 C57.306 54.707 57.376 54.162 ' +
    '57.336 53.613 C57.299 53.105 57.140 53.001 56.666 53.184 C56.364 53.303 56.075 53.434 55.733 53.418 ' +
    'C55.325 53.395 55.087 53.168 55.003 52.803 C54.924 52.455 55.147 52.237 55.450 52.114 C55.854 51.948 ' +
    '56.159 51.644 56.518 51.410 C56.270 51.565 56.059 51.767 55.803 51.913 C55.643 52.006 55.501 52.114 ' +
    '55.325 51.992 C55.114 51.845 55.167 51.637 55.245 51.443 C55.450 50.953 55.678 50.476 56.000 50.056 ' +
    'C56.522 49.365 56.739 48.612 56.760 47.734 C56.789 46.440 57.208 45.267 58.247 44.392 C59.332 43.474 ' +
    '60.825 43.465 61.660 44.365 C61.870 44.591 61.971 44.835 61.928 45.137 C61.866 45.565 61.538 45.708 ' +
    '61.184 45.461 C60.026 44.656 58.650 45.264 58.477 46.684 C58.369 47.572 58.588 48.420 58.970 49.222 ' +
    'C59.199 49.698 59.492 50.139 59.771 50.587 C59.903 50.798 59.999 51.008 59.973 51.268 C59.841 52.642 ' +
    '59.744 54.017 59.582 55.387 C59.576 55.429 59.564 55.469 59.566 55.507 C59.718 57.472 58.730 59.053 ' +
    '57.841 60.669 C57.323 61.614 56.869 62.591 56.544 63.621 C56.250 64.533 56.176 65.449 56.661 66.337 ' +
    'C56.777 66.544 56.932 66.800 56.650 66.985 C56.348 67.183 56.178 66.953 56.000 66.737 C55.152 65.695 ' +
    '55.212 64.472 55.321 63.251 C55.392 62.442 55.493 61.638 55.633 60.837 C55.659 60.685 55.751 60.478 ' +
    '55.602 60.380 C55.411 60.254 55.280 60.469 55.128 60.556 C54.406 60.962 54.125 61.600 54.050 62.407 ' +
    'C53.871 64.448 53.717 66.488 53.558 68.530 C53.536 68.797 53.469 69.049 53.360 69.291 C53.127 69.820 ' +
    '52.655 70.067 52.074 69.977 C51.523 69.892 51.194 69.540 51.149 68.935 C51.074 67.978 51.242 67.032 ' +
    '51.314 66.085 C51.410 64.810 51.553 63.540 51.628 62.267 C51.644 62.043 51.680 61.779 51.400 61.702 ' +
    'C51.107 61.625 50.961 61.857 50.843 62.075 C50.636 62.461 50.598 62.894 50.557 63.314 C50.485 64.020 ' +
    '50.343 64.724 50.396 65.436 C50.442 66.075 50.182 66.569 49.741 67.008 C49.266 67.478 48.791 67.952 ' +
    '48.326 68.432 C48.028 68.737 47.840 69.088 47.847 69.518 C47.866 70.794 47.755 72.074 47.940 73.350 ' +
    'C48.008 73.808 48.152 74.212 48.436 74.571 C50.095 76.677 51.654 78.854 53.293 80.973 C53.990 81.873 ' +
    '54.828 82.601 55.813 83.163 Z',
  sclera:
    'M36.220 44.350 C35.161 45.001 33.962 45.219 32.755 45.246 C30.481 45.300 28.331 44.745 26.449 43.438 ' +
    'C24.074 41.790 22.728 39.429 22.269 36.635 C21.305 30.779 25.060 25.191 30.866 24.014 C37.153 22.742 ' +
    '42.329 26.632 43.326 32.524 C43.836 35.542 43.250 38.320 41.296 40.745 C40.952 41.170 40.570 41.559 ' +
    '40.010 41.954 C38.880 42.980 37.580 43.780 36.220 44.350 Z',
  pupil:
    'M40.892 40.721 C41.997 39.067 42.619 37.298 42.230 35.285 C41.811 33.108 40.490 31.561 38.540 30.679 ' +
    'C35.095 29.123 31.686 29.264 28.680 31.716 C26.341 33.623 25.445 36.227 26.178 39.180 C26.912 42.133 ' +
    '28.897 43.918 31.882 44.569 C33.345 44.885 34.777 44.731 36.220 44.350 C38.600 44.100 40.150 42.700 ' +
    '40.892 40.721 Z',
  glint:
    'M35.388 32.437 C35.374 31.879 35.621 31.470 36.075 31.221 C36.545 30.965 37.023 31.052 37.449 31.366 ' +
    'C38.208 31.923 38.641 32.676 38.697 33.621 C38.731 34.202 38.786 34.795 38.592 35.367 C38.363 36.041 ' +
    '37.968 36.226 37.396 35.825 C36.218 35.007 35.621 33.822 35.388 32.437 Z',
  mouth:
    'M38.194 57.250 C37.151 58.324 35.925 57.710 34.317 56.999 C33.560 56.663 32.720 56.308 31.776 56.095 ' +
    'C30.959 55.908 30.062 55.830 29.077 55.966 C24.516 56.586 21.250 54.866 23.087 50.495 C23.644 49.167 ' +
    '24.719 48.404 25.867 48.100 C27.418 47.687 29.104 48.112 29.820 49.122 C30.317 49.822 30.768 50.610 ' +
    '31.288 51.340 C31.793 52.050 32.359 52.704 33.088 53.165 C34.434 54.018 35.989 52.982 37.316 53.291 ' +
    'C37.710 53.379 38.084 53.588 38.427 54.000 C38.507 54.095 38.577 54.195 38.637 54.299 C39.204 55.247 ' +
    '38.976 56.445 38.194 57.250 Z',
  toothL:
    'M31.288 51.340 C29.745 52.592 27.332 54.334 26.233 54.012 C25.173 53.699 25.488 50.458 25.867 48.100 ' +
    'C27.417 47.687 29.104 48.112 29.820 49.122 C30.316 49.822 30.768 50.611 31.288 51.340 Z',
  toothM:
    'M34.316 56.999 C33.560 56.663 32.720 56.308 31.775 56.095 C32.405 55.411 33.546 54.244 33.905 54.376 ' +
    'C34.255 54.507 34.311 56.075 34.316 56.999 Z',
  toothR:
    'M38.637 54.299 C38.236 54.650 37.872 54.900 37.697 54.833 C37.465 54.749 37.360 54.032 37.316 53.291 ' +
    'C37.709 53.379 38.084 53.588 38.427 54.000 C38.507 54.095 38.577 54.195 38.637 54.299 Z',
});

function createPrng(seedInit) {
  let s = seedInit % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function wrapTexture(
  THREE,
  canvas,
  { repeat = [1, 1], srgb = false, clamp = false, maxAnisotropy = 16, anisotropy } = {},
) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  const resolvedAniso = anisotropy !== undefined ? anisotropy : maxAnisotropy;
  tex.anisotropy = Math.min(16, Math.max(1, resolvedAniso || 1));
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function wrapDataTexture(
  THREE,
  data,
  width,
  height,
  { repeat = [1, 1], srgb = false, clamp = false, maxAnisotropy = 16, anisotropy } = {},
) {
  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.flipY = true;
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  const resolvedAniso = anisotropy !== undefined ? anisotropy : maxAnisotropy;
  tex.anisotropy = Math.min(16, Math.max(1, resolvedAniso || 1));
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function enforceMinRoughness(buf, minVal = 0.22) {
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] < minVal) buf[i] = minVal;
  }
  return buf;
}

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

/**
 * Self-contained ES5-safe PBR pixel buffer kernel (runnable both synchronously and inside a Blob Web Worker).
 * Uses 1D X-LUTs, trig addition identities, precomputed noise LUTs, and 512x512 auxiliary maps.
 */
function pbrPixelKernel() {
  function kPrng(seedInit) {
    var s = seedInit % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function kClamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function kClampRange(v, minV, maxV) {
    var r = (v + 0.5) | 0;
    return r < minV ? minV : r > maxV ? maxV : r;
  }

  function kSmooth(e0, e1, x) {
    var t = kClamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  function kMinRough(buf, minVal) {
    for (var i = 0; i < buf.length; i++) {
      if (buf[i] < minVal) buf[i] = minVal;
    }
  }

  function kNoiseLut(rand) {
    var lut = new Float32Array(4096);
    for (var i = 0; i < 4096; i++) lut[i] = rand() - 0.5;
    return lut;
  }

  function kStampRivet(data, height, rough, metal, size, cx, cy, r, bright, clamp) {
    var r2 = r * r;
    var r2Lim = r2 * 1.65;
    var ir = Math.ceil(r + 1.5);
    var xStart = Math.round(cx) - ir;
    var xEnd = Math.round(cx) + ir;
    var yStart = Math.round(cy) - ir;
    var yEnd = Math.round(cy) + ir;
    for (var yy = yStart; yy <= yEnd; yy++) {
      var wy = clamp ? Math.min(size - 1, Math.max(0, yy)) : ((yy % size) + size) % size;
      var dy = yy - cy;
      var dy2 = dy * dy;
      var row = wy * size;
      for (var xx = xStart; xx <= xEnd; xx++) {
        var dx = xx - cx;
        var d2 = dx * dx + dy2;
        if (d2 > r2Lim) continue;
        var wx = clamp ? Math.min(size - 1, Math.max(0, xx)) : ((xx % size) + size) % size;
        var d = Math.sqrt(d2) / r;
        var idx = row + wx;
        var p = idx << 2;
        if (d <= 1.0) {
          var dome = Math.sqrt(Math.max(0, 1.0 - d * d));
          var hVal = 0.62 + dome * 0.34;
          if (hVal > height[idx]) height[idx] = hVal > 1 ? 1 : hVal;
          var rVal = 0.34 + (1.0 - dome) * 0.14;
          if (rVal < rough[idx]) rough[idx] = rVal;
          var mVal = 0.72 + dome * 0.16;
          if (mVal > metal[idx]) metal[idx] = mVal;
          var shade = bright * (0.76 + dome * 0.32);
          var sr = kClampRange(shade, 0, 255);
          var sg = kClampRange(shade * 0.99, 0, 255);
          var sb = kClampRange(shade * 0.97, 0, 255);
          if (sr > data[p]) data[p] = sr;
          if (sg > data[p + 1]) data[p + 1] = sg;
          if (sb > data[p + 2]) data[p + 2] = sb;
        } else {
          var nh = height[idx] - 0.10;
          height[idx] = nh < 0 ? 0 : nh;
          data[p] = kClampRange(data[p] * 0.84, 8, 255);
          data[p + 1] = kClampRange(data[p + 1] * 0.84, 8, 255);
          data[p + 2] = kClampRange(data[p + 2] * 0.84, 8, 255);
        }
      }
    }
  }

  function buildNormalBytes(heightBuf, size, strength, clamp) {
    var data = new Uint8Array(size * size * 4);
    var maxIdx = size - 1;
    var rowM, row0, rowP, xm, xp, tl, t, tr, l, r, bl, b, br, dX, dY, nx, ny, inv, idx, v0, v1, v2;
    for (var y = 0; y < size; y++) {
      rowM = (y > 0 ? y - 1 : clamp ? 0 : maxIdx) * size;
      row0 = y * size;
      rowP = (y < maxIdx ? y + 1 : clamp ? maxIdx : 0) * size;
      for (var x = 0; x < size; x++) {
        xm = x > 0 ? x - 1 : clamp ? 0 : maxIdx;
        xp = x < maxIdx ? x + 1 : clamp ? maxIdx : 0;

        tl = heightBuf[rowM + xm];
        t = heightBuf[rowM + x];
        tr = heightBuf[rowM + xp];
        l = heightBuf[row0 + xm];
        r = heightBuf[row0 + xp];
        bl = heightBuf[rowP + xm];
        b = heightBuf[rowP + x];
        br = heightBuf[rowP + xp];

        dX = tr + 2.0 * r + br - (tl + 2.0 * l + bl);
        dY = bl + 2.0 * b + br - (tl + 2.0 * t + tr);
        nx = -dX * strength;
        ny = dY * strength;
        inv = 127.5 / Math.sqrt(nx * nx + ny * ny + 1.0);
        idx = (row0 + x) << 2;
        v0 = (nx * inv + 128.0) | 0;
        v1 = (ny * inv + 128.0) | 0;
        v2 = (inv + 128.0) | 0;
        data[idx] = v0 < 0 ? 0 : v0 > 255 ? 255 : v0;
        data[idx + 1] = v1 < 0 ? 0 : v1 > 255 ? 255 : v1;
        data[idx + 2] = v2 < 0 ? 0 : v2 > 255 ? 255 : v2;
        data[idx + 3] = 255;
      }
    }
    return data;
  }

  function buildGrayBytes(buf, srcSize, dstSize) {
    var outSize = dstSize || srcSize;
    var step = Math.max(1, (srcSize / outSize) | 0);
    var data = new Uint8Array(outSize * outSize * 4);
    var p = 0;
    var row, v;
    for (var y = 0; y < outSize; y++) {
      row = y * step * srcSize;
      for (var x = 0; x < outSize; x++) {
        v = (buf[row + x * step] * 255 + 0.5) | 0;
        if (v < 0) v = 0;
        else if (v > 255) v = 255;
        data[p] = v;
        data[p + 1] = v;
        data[p + 2] = v;
        data[p + 3] = 255;
        p += 4;
      }
    }
    return data;
  }

  var scratchCap = 0;
  var scratchH = null;
  var scratchR = null;
  var scratchM = null;
  var scratchEm = null;
  function getWorkBufs(n, needEmissive) {
    if (n > scratchCap) {
      scratchCap = n;
      scratchH = new Float32Array(n);
      scratchR = new Float32Array(n);
      scratchM = new Float32Array(n);
      scratchEm = needEmissive ? new Float32Array(n) : null;
    } else if (needEmissive && !scratchEm) {
      scratchEm = new Float32Array(scratchCap);
    }
    return {
      height: scratchH.subarray(0, n),
      rough: scratchR.subarray(0, n),
      metal: scratchM.subarray(0, n),
      emissive: needEmissive ? scratchEm.subarray(0, n) : null,
    };
  }

  function buildCarbon(size, auxSize) {
    var rand = kPrng(1031);
    var n = size * size;
    var mapBytes = new Uint8Array(n * 4);
    var wb = getWorkBufs(n, false);
    var height = wb.height;
    var rough = wb.rough;
    var metal = wb.metal;
    var noiseLut = kNoiseLut(rand);

    var stringerCount = 44;
    var vertSeamCount = 8;
    var horizSeams = [0.05, 0.17, 0.326, 0.51, 0.707, 0.86, 0.96];
    var cell = 4;

    var xStreak = new Float32Array(size);
    var xRibH = new Float32Array(size);
    var xRibE = new Float32Array(size);
    var xVG = new Float32Array(size);
    var xVAo = new Float32Array(size);
    var xVB = new Float32Array(size);
    var xPanel = new Int32Array(size);
    var xStrand = new Float32Array(size);
    var vCellPx = size / vertSeamCount;

    for (var x = 0; x < size; x++) {
      var u = x / size;
      xStreak[x] =
        (Math.sin(u * Math.PI * 18.0 + 0.7) * 0.35 +
          Math.sin(u * Math.PI * 46.0 + 2.1) * 0.25 +
          (rand() - 0.5) * 0.4) *
          0.5 +
        0.5;
      var strPhase = (u * stringerCount) % 1.0;
      var ribDist = Math.abs(strPhase - 0.5) * 2.0;
      xRibH[x] = 1.0 - kSmooth(0.46, 0.84, ribDist);
      xRibE[x] = kSmooth(0.42, 0.58, ribDist) * (1.0 - kSmooth(0.76, 0.92, ribDist));
      var vFrac = (u * vertSeamCount) % 1.0;
      var vDistPx = Math.min(vFrac, 1.0 - vFrac) * vCellPx;
      xVG[x] = vDistPx < 1.8 ? 1.0 - vDistPx / 1.8 : 0.0;
      xVAo[x] = vDistPx < 11.0 ? (1.0 - vDistPx / 11.0) * 0.34 : 0.0;
      xVB[x] = vDistPx >= 1.8 && vDistPx < 4.5 ? 1.0 - Math.abs(vDistPx - 3.0) / 1.5 : 0.0;
      xPanel[x] = Math.floor(u * vertSeamCount);
      xStrand[x] = Math.sin(((x % cell) / cell) * Math.PI);
    }

    var yStrandLut = [
      Math.sin(0),
      Math.sin(0.25 * Math.PI),
      Math.sin(0.5 * Math.PI),
      Math.sin(0.75 * Math.PI),
    ];

    for (var y = 0; y < size; y++) {
      var vUp = 1.0 - y / (size - 1);
      var hGroove = 0;
      var hAo = 0;
      var hBevel = 0;
      var yBandIdx = 0;
      for (var s = 0; s < horizSeams.length; s++) {
        if (vUp > horizSeams[s]) yBandIdx = s + 1;
        var distPx = Math.abs(vUp - horizSeams[s]) * size;
        if (distPx < 2.2) {
          var gTmp = 1.0 - distPx / 2.2;
          if (gTmp > hGroove) hGroove = gTmp;
        }
        if (distPx < 14.0) {
          var aTmp = (1.0 - distPx / 14.0) * 0.38;
          if (aTmp > hAo) hAo = aTmp;
        }
        if (distPx >= 2.0 && distPx < 5.0) {
          var bTmp = 1.0 - Math.abs(distPx - 3.2) / 1.8;
          if (bTmp > hBevel) hBevel = bTmp;
        }
      }

      var aftSootBase = Math.pow(kClamp01((0.26 - vUp) / 0.26), 1.6);
      var upperWeather = kClamp01(Math.sin(vUp * Math.PI * 3.2) * 0.5 + 0.5) * 0.14;
      var gy = y >> 2;
      var yStrand = yStrandLut[y & 3];
      var row = y * size;

      for (var xx = 0; xx < size; xx++) {
        var idx = row + xx;
        var twillPhase = ((xx >> 2) + gy) & 3;
        var strand = twillPhase < 2 ? xStrand[xx] : yStrand;
        var ribH = xRibH[xx];
        var groove = hGroove > xVG[xx] ? hGroove : xVG[xx];
        var ao = hAo > xVAo[xx] ? hAo : xVAo[xx];
        var bevel = hBevel > xVB[xx] ? hBevel : xVB[xx];
        var panelSeed = ((xPanel[xx] * 7 + yBandIdx * 13) % 7) / 6.0 - 0.5;
        var soot = kClamp01(aftSootBase * (0.65 + 0.35 * xStreak[xx]) + upperWeather * 0.25);
        var grain = noiseLut[(idx * 17 + xx * 31) & 4095] * 0.04;

        height[idx] = kClamp01(0.42 + ribH * 0.26 + strand * 0.08 + bevel * 0.06 - groove * 0.40 + grain);
        var rVal = kClamp01(
          0.78 - ribH * 0.14 - strand * 0.05 - bevel * 0.24 + groove * 0.14 + soot * 0.12 + grain * 0.5,
        );
        rough[idx] = rVal < 0.22 ? 0.22 : rVal;
        metal[idx] = kClamp01(0.20 + ribH * 0.14 + bevel * 0.26 - groove * 0.10 - soot * 0.14);

        var baseTone = 38 + panelSeed * 7.5 + ribH * 14 + xRibE[xx] * 6 + strand * 4.5 + bevel * 14;
        var darkened = (baseTone * (1.0 - ao * 0.58) - groove * 18) * (1.0 - soot * 0.46) + grain * 34;
        var p = idx << 2;
        mapBytes[p] = kClampRange(darkened * 1.02, 10, 255);
        mapBytes[p + 1] = kClampRange(darkened, 10, 255);
        mapBytes[p + 2] = kClampRange(darkened * 0.99 + ribH * 2.5, 10, 255);
        mapBytes[p + 3] = 255;
      }
    }

    for (var hs = 0; hs < horizSeams.length; hs++) {
      var cy = (1.0 - horizSeams[hs]) * (size - 1);
      for (var i = 0; i < 64; i++) {
        var cx = ((i + 0.5) / 64) * size;
        kStampRivet(mapBytes, height, rough, metal, size, cx, cy - 6, 2.1, 110, false);
        kStampRivet(mapBytes, height, rough, metal, size, cx, cy + 6, 2.1, 110, false);
      }
    }
    for (var k = 0; k < vertSeamCount; k++) {
      var rcx = (k / vertSeamCount) * size;
      for (var ry = 24; ry < size - 24; ry += 22) {
        kStampRivet(mapBytes, height, rough, metal, size, rcx - 5.5, ry, 1.8, 102, false);
        kStampRivet(mapBytes, height, rough, metal, size, rcx + 5.5, ry, 1.8, 102, false);
      }
    }

    kMinRough(rough, 0.22);
    return {
      mapBytes: mapBytes,
      normalBytes: buildNormalBytes(height, size, 2.8, false),
      roughBytes: buildGrayBytes(rough, size, auxSize),
      metalBytes: buildGrayBytes(metal, size, auxSize),
      size: size,
      auxSize: auxSize,
    };
  }

  function buildRaceway(size, auxSize) {
    var rand = kPrng(1777);
    var n = size * size;
    var mapBytes = new Uint8Array(n * 4);
    var wb = getWorkBufs(n, false);
    var height = wb.height;
    var rough = wb.rough;
    var metal = wb.metal;
    var noiseLut = kNoiseLut(rand);

    var colGrain = new Float32Array(size);
    var xFlange = new Uint8Array(size);
    var xGroove = new Float32Array(size);
    var xBevel = new Float32Array(size);
    var xSin05 = new Float32Array(size);
    var xCos05 = new Float32Array(size);

    for (var x = 0; x < size; x++) {
      colGrain[x] = (rand() - 0.5) * 0.14;
      var u = x / (size - 1);
      var fl = u < 0.14 || u > 0.86;
      xFlange[x] = fl ? 1 : 0;
      var edgeSlot = Math.min(Math.abs(u - 0.14), Math.abs(u - 0.86)) * size;
      var innerSlot = Math.min(Math.abs(u - 0.22), Math.abs(u - 0.78)) * size;
      var eg = edgeSlot < 3.0 ? 1.0 - edgeSlot / 3.0 : 0.0;
      var ig = innerSlot < 2.2 ? (1.0 - innerSlot / 2.2) * 0.85 : 0.0;
      xGroove[x] = eg > ig ? eg : ig;
      xBevel[x] = fl ? 0 : Math.sin(kClamp01((u - 0.14) / 0.72) * Math.PI) * 14;
      xSin05[x] = Math.sin(x * 0.5);
      xCos05[x] = Math.cos(x * 0.5);
    }

    var panelY = [0.06, 0.18, 0.30, 0.44, 0.58, 0.72, 0.86];
    for (var y = 0; y < size; y++) {
      var vUp = 1.0 - y / (size - 1);
      var seamY = 0;
      var aoY = 0;
      var panelIdx = 0;
      for (var i = 0; i < panelY.length; i++) {
        if (vUp > panelY[i]) panelIdx = i + 1;
        var d = Math.abs(vUp - panelY[i]) * size;
        if (d < 2.5) {
          var sTmp = 1.0 - d / 2.5;
          if (sTmp > seamY) seamY = sTmp;
        }
        if (d < 11.0) {
          var aTmp = (1.0 - d / 11.0) * 0.34;
          if (aTmp > aoY) aoY = aTmp;
        }
      }
      var soot = Math.pow(kClamp01((0.18 - vUp) / 0.18), 1.5) * 0.35;
      var panelShift = panelIdx % 2 === 0 ? 4 : -4;
      var sinY04 = Math.sin(y * 0.04);
      var cosY04 = Math.cos(y * 0.04);
      var row = y * size;

      for (var xx = 0; xx < size; xx++) {
        var idx = row + xx;
        var flg = xFlange[xx];
        var groove = seamY > xGroove[xx] ? seamY : xGroove[xx];
        var nSample = noiseLut[(xx * 1973 + y * 9277 + (xx ^ y) * 26699) & 4095];
        var streak =
          colGrain[xx] +
          (sinY04 * xCos05[xx] + cosY04 * xSin05[xx]) * 0.03 +
          nSample * 0.025;

        height[idx] = kClamp01((flg ? 0.38 : 0.64) + streak * 0.16 - groove * 0.34);
        rough[idx] = kClamp01((flg ? 0.46 : 0.36) + streak * 0.14 + groove * 0.24 + soot * 0.28);
        metal[idx] = kClamp01((flg ? 0.68 : 0.34) - groove * 0.16 - soot * 0.22);

        var base = flg ? 76 + streak * 22 : 222 + xBevel[xx] + panelShift + streak * 24;
        var val = (base * (1.0 - aoY * 0.48) - groove * 72) * (1.0 - soot);
        var p = idx << 2;
        mapBytes[p] = kClampRange(val * 0.985, 16, 255);
        mapBytes[p + 1] = kClampRange(val * 0.995, 16, 255);
        mapBytes[p + 2] = kClampRange(val * 1.02, 16, 255);
        mapBytes[p + 3] = 255;
      }
    }

    var boltXs = [size * 0.18, size * 0.27, size * 0.73, size * 0.82];
    for (var pi = 0; pi < panelY.length; pi++) {
      var cy = (1.0 - panelY[pi]) * (size - 1);
      for (var bi = 0; bi < boltXs.length; bi++) {
        var bx = boltXs[bi];
        kStampRivet(mapBytes, height, rough, metal, size, bx, cy - 8, 3.2, 165, true);
        kStampRivet(mapBytes, height, rough, metal, size, bx, cy + 8, 3.2, 165, true);
      }
    }

    var lxStart = Math.round(size * 0.28);
    var lxEnd = Math.round(size * 0.72);
    for (var l = 0; l < 6; l++) {
      var ly = Math.round(size * 0.72 + l * 9);
      for (var lyy = ly; lyy < ly + 4; lyy++) {
        var lRow = lyy * size;
        for (var lxx = lxStart; lxx < lxEnd; lxx++) {
          var lIdx = lRow + lxx;
          height[lIdx] = 0.14;
          rough[lIdx] = 0.72;
          metal[lIdx] = 0.35;
        }
      }
    }

    kMinRough(rough, 0.22);
    return {
      mapBytes: mapBytes,
      normalBytes: buildNormalBytes(height, size, 2.5, true),
      roughBytes: buildGrayBytes(rough, size, auxSize),
      metalBytes: buildGrayBytes(metal, size, auxSize),
      size: size,
      auxSize: auxSize,
    };
  }

  function buildAftSkirt(size, auxSize) {
    var rand = kPrng(1913);
    var n = size * size;
    var mapBytes = new Uint8Array(n * 4);
    var wb = getWorkBufs(n, false);
    var height = wb.height;
    var rough = wb.rough;
    var metal = wb.metal;
    var noiseLut = kNoiseLut(rand);

    var panels = 12;
    var pSpan = size / panels;
    var xVG = new Float32Array(size);
    var xTone = new Float32Array(size);
    for (var x = 0; x < size; x++) {
      var u = x / size;
      var pFrac = (u * panels) % 1.0;
      var vDist = Math.min(pFrac, 1.0 - pFrac) * pSpan;
      xVG[x] = vDist < 2.0 ? 1.0 - vDist / 2.0 : 0.0;
      xTone[x] = Math.floor(u * panels) % 2 === 0 ? 5 : -5;
    }

    for (var y = 0; y < size; y++) {
      var vUp = 1.0 - y / (size - 1);
      var isHeatSkirt = vUp < 0.24;
      var collarGroove = Math.abs(vUp - 0.24) * size < 3.0 ? 1.0 : 0.0;
      var topGroove = Math.abs(vUp - 0.92) * size < 2.2 ? 1.0 : 0.0;
      var hGroove = collarGroove > topGroove ? collarGroove : topGroove;
      var soot = Math.pow(kClamp01((0.46 - vUp) / 0.46), 1.4) * 0.42;
      var blueRim = isHeatSkirt ? kClamp01((0.18 - vUp) / 0.18) : 0;
      var row = y * size;

      for (var xx = 0; xx < size; xx++) {
        var idx = row + xx;
        var groove = hGroove > xVG[xx] ? hGroove : xVG[xx];
        var grain = noiseLut[(xx * 1973 + y * 9277 + (xx ^ y) * 26699) & 4095] * 0.04;

        height[idx] = kClamp01((isHeatSkirt ? 0.38 : 0.58) - groove * 0.34 + grain);
        rough[idx] = kClamp01((isHeatSkirt ? 0.40 : 0.44) + groove * 0.22 + soot * 0.20);
        metal[idx] = kClamp01((isHeatSkirt ? 0.78 : 0.64) - soot * 0.16);

        var p = idx << 2;
        if (isHeatSkirt) {
          var baseH = 52 - groove * 20 + grain * 24;
          mapBytes[p] = kClampRange(baseH * (1.0 - blueRim * 0.15), 12, 255);
          mapBytes[p + 1] = kClampRange(baseH * (1.0 + blueRim * 0.05), 12, 255);
          mapBytes[p + 2] = kClampRange(baseH * (1.14 + blueRim * 0.40), 14, 255);
        } else {
          var baseT = (86 + xTone[xx] - groove * 24 + grain * 24) * (1.0 - soot * 0.36);
          mapBytes[p] = kClampRange(baseT * 0.99, 16, 255);
          mapBytes[p + 1] = kClampRange(baseT, 16, 255);
          mapBytes[p + 2] = kClampRange(baseT * 1.04 + soot * 8, 18, 255);
        }
        mapBytes[p + 3] = 255;
      }
    }

    for (var k = 0; k < panels; k++) {
      var cx = ((k + 0.5) / panels) * size;
      kStampRivet(mapBytes, height, rough, metal, size, cx - 12, size * 0.74, 2.3, 140, false);
      kStampRivet(mapBytes, height, rough, metal, size, cx + 12, size * 0.74, 2.3, 140, false);
      kStampRivet(mapBytes, height, rough, metal, size, cx, size * 0.10, 2.3, 140, false);
    }

    kMinRough(rough, 0.22);
    return {
      mapBytes: mapBytes,
      normalBytes: buildNormalBytes(height, size, 2.3, false),
      roughBytes: buildGrayBytes(rough, size, auxSize),
      metalBytes: buildGrayBytes(metal, size, auxSize),
      size: size,
      auxSize: auxSize,
    };
  }

  function buildFairing(size, auxSize) {
    var rand = kPrng(2441);
    var n = size * size;
    var mapBytes = new Uint8Array(n * 4);
    var wb = getWorkBufs(n, false);
    var height = wb.height;
    var rough = wb.rough;
    var metal = wb.metal;
    var noiseLut = kNoiseLut(rand);

    var b1Min = (5.54 - 5.25) / 3.15;
    var b1Max = (5.90 - 5.25) / 3.15;
    var b2Min = (6.22 - 5.25) / 3.15;
    var b2Max = (6.56 - 5.25) / 3.15;
    var topMin = (7.72 - 5.25) / 3.15;
    var topMax = (7.82 - 5.25) / 3.15;
    var seamRings = [0.032, 0.255, 0.465, 0.68, 0.945];

    var xClamDist = new Float32Array(size);
    var xClamG = new Float32Array(size);
    var xClamAo = new Float32Array(size);
    var xSpliceH = new Float32Array(size);
    var xHalfShade = new Float32Array(size);
    var xSin6u = new Float32Array(size);
    var xCos6u = new Float32Array(size);

    for (var x = 0; x < size; x++) {
      var u = x / size;
      var cd = Math.min(Math.abs(u - 0.25), Math.abs(u - 0.75)) * size;
      xClamDist[x] = cd;
      xClamG[x] = cd < 2.2 ? 1.0 - cd / 2.2 : 0.0;
      xClamAo[x] = cd < 10.0 ? (1.0 - cd / 10.0) * 0.28 : 0.0;
      var sd = Math.min(Math.abs(u - 0.39), Math.abs(u - 0.61)) * size;
      xSpliceH[x] = sd < 1.3 ? (1.0 - sd / 1.3) * 0.45 : 0.0;
      xHalfShade[x] = u > 0.25 && u < 0.75 ? 3.5 : -2.5;
      var a6 = u * Math.PI * 6.0;
      xSin6u[x] = Math.sin(a6);
      xCos6u[x] = Math.cos(a6);
    }

    for (var y = 0; y < size; y++) {
      var vUp = 1.0 - y / (size - 1);
      var isOrange =
        (vUp >= b1Min && vUp <= b1Max) ||
        (vUp >= b2Min && vUp <= b2Max) ||
        (vUp >= topMin && vUp <= topMax);
      var isMetalCap = vUp < 0.030 || vUp > 0.945;

      var bandEdgeDist =
        Math.min(
          Math.abs(vUp - b1Min),
          Math.abs(vUp - b1Max),
          Math.abs(vUp - b2Min),
          Math.abs(vUp - b2Max),
          Math.abs(vUp - topMin),
          Math.abs(vUp - topMax),
        ) * size;
      var bandEdgeHair = bandEdgeDist < 1.6 ? 1.0 - bandEdgeDist / 1.6 : 0.0;

      var hRingG = 0;
      var hRingAo = 0;
      for (var s = 0; s < seamRings.length; s++) {
        var d = Math.abs(vUp - seamRings[s]) * size;
        if (d < 1.8) {
          var gTmp = 1.0 - d / 1.8;
          if (gTmp > hRingG) hRingG = gTmp;
        }
        if (d < 9.0) {
          var aTmp = (1.0 - d / 9.0) * 0.26;
          if (aTmp > hRingAo) hRingAo = aTmp;
        }
      }

      var sin8v = Math.sin(vUp * 8.0);
      var cos8v = Math.cos(vUp * 8.0);
      var orangeHeightAdd = isOrange ? 0.025 : 0;
      var metalVal = isMetalCap ? 0.76 : isOrange ? 0.12 : 0.05;
      var roughBase = isMetalCap ? 0.36 : isOrange ? 0.39 : 0.54;
      var row = y * size;

      for (var xx = 0; xx < size; xx++) {
        var idx = row + xx;
        var groove = Math.max(hRingG, xClamG[xx], xSpliceH[xx]);
        var ao = hRingAo > xClamAo[xx] ? hRingAo : xClamAo[xx];
        var n0 = noiseLut[(xx * 1973 + y * 9277 + (xx ^ y) * 26699) & 4095];
        var n1 = noiseLut[(xx * 3571 + y * 5113 + idx * 13) & 4095];
        var grain = n0 * 0.032;
        var microWear = bandEdgeHair * (n1 > 0.05 ? 0.38 : 0.14);
        var patina = (xSin6u[xx] * cos8v + xCos6u[xx] * sin8v) * 0.015 + n1 * 0.018;

        height[idx] = kClamp01(0.56 - groove * 0.34 + orangeHeightAdd + grain * 0.4);
        rough[idx] = kClamp01(roughBase + groove * 0.20 + microWear * 0.18 + patina * 0.5);
        metal[idx] = metalVal;

        var p = idx << 2;
        if (isMetalCap) {
          var tm = (82 + patina * 140 - groove * 26) * (1.0 - ao * 0.35);
          mapBytes[p] = kClampRange(tm * 1.02, 24, 255);
          mapBytes[p + 1] = kClampRange(tm, 24, 255);
          mapBytes[p + 2] = kClampRange(tm * 0.98, 24, 255);
        } else if (isOrange) {
          var wearWhite = xClamDist[xx] < 4.5 && n1 > 0.22 ? 0.32 : 0.0;
          var mul = 1.0 - ao * 0.42 - groove * 0.28 - microWear * 0.22;
          mapBytes[p] = kClampRange((244 * (1.0 - wearWhite) + 225 * wearWhite) * mul + patina * 110, 22, 255);
          mapBytes[p + 1] = kClampRange((121 * (1.0 - wearWhite) + 215 * wearWhite) * mul + patina * 60, 16, 255);
          mapBytes[p + 2] = kClampRange((31 * (1.0 - wearWhite) + 205 * wearWhite) * mul + patina * 25, 10, 255);
        } else {
          var base =
            (234 + xHalfShade[xx] + patina * 160 - bandEdgeHair * 14) * (1.0 - ao * 0.34) - groove * 34;
          mapBytes[p] = kClampRange(base * 0.995, 40, 255);
          mapBytes[p + 1] = kClampRange(base * 0.990, 40, 255);
          mapBytes[p + 2] = kClampRange(base * 0.976, 40, 255);
        }
        mapBytes[p + 3] = 255;
      }
    }

    var clams = [0.25, 0.75];
    for (var ci = 0; ci < clams.length; ci++) {
      var ccx = clams[ci] * size;
      for (var cy = 55; cy < size - 42; cy += 22) {
        kStampRivet(mapBytes, height, rough, metal, size, ccx - 6, cy, 1.9, 138, false);
        kStampRivet(mapBytes, height, rough, metal, size, ccx + 6, cy, 1.9, 138, false);
      }
    }
    for (var ri = 0; ri < 48; ri++) {
      kStampRivet(mapBytes, height, rough, metal, size, ((ri + 0.5) / 48) * size, size * 0.985, 2.1, 155, false);
    }

    var vents = [
      [0.42, 0.26],
      [0.58, 0.26],
      [0.43, 0.54],
      [0.57, 0.54],
      [0.34, 0.36],
      [0.66, 0.36],
    ];
    for (var vi = 0; vi < vents.length; vi++) {
      var vx = Math.round(vents[vi][0] * size);
      var vy = Math.round((1.0 - vents[vi][1]) * (size - 1));
      for (var dy = -6; dy <= 6; dy++) {
        for (var dx = -6; dx <= 6; dx++) {
          var vd = Math.sqrt(dx * dx + dy * dy);
          if (vd > 6) continue;
          var wx = (((vx + dx) % size) + size) % size;
          var wy = Math.min(size - 1, Math.max(0, vy + dy));
          var vIdx = wy * size + wx;
          var vp = vIdx << 2;
          if (vd < 3.6) {
            height[vIdx] = 0.14;
            rough[vIdx] = 0.78;
            metal[vIdx] = 0.30;
            mapBytes[vp] = 28;
            mapBytes[vp + 1] = 30;
            mapBytes[vp + 2] = 33;
          } else {
            height[vIdx] = 0.66;
            rough[vIdx] = 0.36;
            metal[vIdx] = 0.72;
            mapBytes[vp] = 128;
            mapBytes[vp + 1] = 130;
            mapBytes[vp + 2] = 134;
          }
        }
      }
    }

    kMinRough(rough, 0.22);
    return {
      mapBytes: mapBytes,
      normalBytes: buildNormalBytes(height, size, 2.2, false),
      roughBytes: buildGrayBytes(rough, size, auxSize),
      metalBytes: buildGrayBytes(metal, size, auxSize),
      size: size,
      auxSize: auxSize,
    };
  }

  function buildBooster(size, auxSize) {
    var rand = kPrng(2897);
    var n = size * size;
    var mapBytes = new Uint8Array(n * 4);
    var wb = getWorkBufs(n, false);
    var height = wb.height;
    var rough = wb.rough;
    var metal = wb.metal;
    var noiseLut = kNoiseLut(rand);

    var fieldJoints = [0.06, 0.24, 0.42, 0.513, 0.68, 0.84, 0.96];
    var vertSeams = 4;
    var vCellPx = size / vertSeams;
    var xVG = new Float32Array(size);
    var xVAo = new Float32Array(size);
    var xSin24 = new Float32Array(size);
    var xCos24 = new Float32Array(size);

    for (var x = 0; x < size; x++) {
      var u = x / size;
      var vFrac = (u * vertSeams) % 1.0;
      var vDistPx = Math.min(vFrac, 1.0 - vFrac) * vCellPx;
      xVG[x] = vDistPx < 1.8 ? 1.0 - vDistPx / 1.8 : 0.0;
      xVAo[x] = vDistPx < 9.0 ? (1.0 - vDistPx / 9.0) * 0.22 : 0.0;
      var a24 = u * Math.PI * 24;
      xSin24[x] = Math.sin(a24);
      xCos24[x] = Math.cos(a24);
    }

    for (var y = 0; y < size; y++) {
      var vUp = 1.0 - y / (size - 1);
      var inFieldJoint = false;
      var ringG = 0;
      var ringAo = 0;
      var segIdx = 0;
      for (var s = 0; s < fieldJoints.length; s++) {
        if (vUp > fieldJoints[s]) segIdx = s + 1;
        var d = Math.abs(vUp - fieldJoints[s]) * size;
        if (d < 5.5) inFieldJoint = true;
        if (d >= 4.5 && d < 7.0) {
          var rTmp = 1.0 - Math.abs(d - 5.5) / 1.5;
          if (rTmp > ringG) ringG = rTmp;
        }
        if (d < 13.0) {
          var aTmp = (1.0 - d / 13.0) * 0.28;
          if (aTmp > ringAo) ringAo = aTmp;
        }
      }

      var isAftSkirt = vUp < 0.055;
      var isDarkMetal = inFieldJoint || isAftSkirt;
      var soot = Math.pow(kClamp01((0.24 - vUp) / 0.24), 1.5) * 0.38;
      var segTone = segIdx % 2 === 0 ? 4.5 : -4.0;
      var cosSeg = Math.cos(segIdx * 1.7);
      var sinSeg = Math.sin(segIdx * 1.7);
      var blueRim = isAftSkirt ? kClamp01((0.055 - vUp) / 0.055) : 0;
      var hBase = inFieldJoint ? 0.68 : isAftSkirt ? 0.42 : 0.54;
      var rBase = isDarkMetal ? 0.36 : 0.48;
      var mBase = isDarkMetal ? 0.78 : 0.20;
      var row = y * size;

      for (var xx = 0; xx < size; xx++) {
        var idx = row + xx;
        var groove = ringG > xVG[xx] ? ringG : xVG[xx];
        var ao = ringAo > xVAo[xx] ? ringAo : xVAo[xx];
        var grain = noiseLut[(xx * 1973 + y * 9277 + (xx ^ y) * 26699) & 4095] * 0.036;
        var streak = (xSin24[xx] * cosSeg + xCos24[xx] * sinSeg) * 0.015;

        height[idx] = kClamp01(hBase - groove * 0.34 + grain * 0.4);
        rough[idx] = kClamp01(rBase + groove * 0.20 + soot * 0.24 + grain * 0.3);
        metal[idx] = kClamp01(mBase - groove * 0.14 - soot * 0.16);

        var p = idx << 2;
        if (isDarkMetal) {
          var baseD = 52 - groove * 16 + grain * 24;
          mapBytes[p] = kClampRange(baseD * (1.0 - blueRim * 0.12), 14, 255);
          mapBytes[p + 1] = kClampRange(baseD * (1.0 + blueRim * 0.04), 14, 255);
          mapBytes[p + 2] = kClampRange(baseD * (1.06 + blueRim * 0.34), 16, 255);
        } else {
          var baseW = (224 + segTone + streak * 160 + grain * 24) * (1.0 - ao * 0.36 - soot * 0.38) - groove * 34;
          mapBytes[p] = kClampRange(baseW * 0.992, 24, 255);
          mapBytes[p + 1] = kClampRange(baseW * 0.990, 24, 255);
          mapBytes[p + 2] = kClampRange(baseW * 0.980 + soot * 10, 24, 255);
        }
        mapBytes[p + 3] = 255;
      }
    }

    for (var f = 0; f < fieldJoints.length; f++) {
      var cy = (1.0 - fieldJoints[f]) * (size - 1);
      for (var i = 0; i < 40; i++) {
        var cx = ((i + 0.5) / 40) * size;
        kStampRivet(mapBytes, height, rough, metal, size, cx, cy - 13, 1.9, 132, false);
        kStampRivet(mapBytes, height, rough, metal, size, cx, cy + 13, 1.9, 132, false);
      }
    }

    kMinRough(rough, 0.22);
    return {
      mapBytes: mapBytes,
      normalBytes: buildNormalBytes(height, size, 2.5, false),
      roughBytes: buildGrayBytes(rough, size, auxSize),
      metalBytes: buildGrayBytes(metal, size, auxSize),
      size: size,
      auxSize: auxSize,
    };
  }

  function buildBoosterCone(size, auxSize) {
    var rand = kPrng(2999);
    var n = size * size;
    var mapBytes = new Uint8Array(n * 4);
    var wb = getWorkBufs(n, false);
    var height = wb.height;
    var rough = wb.rough;
    var metal = wb.metal;
    var noiseLut = kNoiseLut(rand);

    var xSplitG = new Float32Array(size);
    for (var x = 0; x < size; x++) {
      var u = x / size;
      var sd = Math.min(Math.abs(u - 0.25), Math.abs(u - 0.75)) * size;
      xSplitG[x] = sd < 1.8 ? 1.0 - sd / 1.8 : 0.0;
    }

    for (var y = 0; y < size; y++) {
      var vUp = 1.0 - y / (size - 1);
      var isBaseCollar = vUp < 0.085;
      var collarG = Math.abs(vUp - 0.085) * size < 2.5 ? 1.0 : 0.0;
      var midSeam = Math.abs(vUp - 0.52) * size < 1.8 ? 0.65 : 0.0;
      var hSeam = collarG > midSeam ? collarG : midSeam;
      var hBase = isBaseCollar ? 0.62 : 0.54;
      var rBase = isBaseCollar ? 0.38 : 0.48;
      var mVal = isBaseCollar ? 0.76 : 0.08;
      var row = y * size;

      for (var xx = 0; xx < size; xx++) {
        var idx = row + xx;
        var seam = hSeam > xSplitG[xx] ? hSeam : xSplitG[xx];
        var grain = noiseLut[(xx * 1973 + y * 9277 + (xx ^ y) * 26699) & 4095] * 0.024;
        height[idx] = kClamp01(hBase - seam * 0.30 + grain * 0.4);
        rough[idx] = kClamp01(rBase + seam * 0.16);
        metal[idx] = mVal;

        var p = idx << 2;
        if (isBaseCollar) {
          var bc = 54 - seam * 14 + grain * 20;
          mapBytes[p] = kClampRange(bc * 1.02, 0, 255);
          mapBytes[p + 1] = kClampRange(bc, 0, 255);
          mapBytes[p + 2] = kClampRange(bc * 0.98, 0, 255);
        } else {
          var bw = 230 - seam * 30 + grain * 20;
          mapBytes[p] = kClampRange(bw * 0.992, 0, 255);
          mapBytes[p + 1] = kClampRange(bw * 0.988, 0, 255);
          mapBytes[p + 2] = kClampRange(bw * 0.976, 0, 255);
        }
        mapBytes[p + 3] = 255;
      }
    }

    for (var i = 0; i < 36; i++) {
      var cx = ((i + 0.5) / 36) * size;
      kStampRivet(mapBytes, height, rough, metal, size, cx, size * 0.94, 2.2, 138, false);
      kStampRivet(mapBytes, height, rough, metal, size, cx, size * 0.89, 1.9, 132, false);
    }

    kMinRough(rough, 0.22);
    return {
      mapBytes: mapBytes,
      normalBytes: buildNormalBytes(height, size, 2.0, false),
      roughBytes: buildGrayBytes(rough, size, auxSize),
      metalBytes: buildGrayBytes(metal, size, auxSize),
      size: size,
      auxSize: auxSize,
    };
  }

  function buildTitanium(size, auxSize) {
    var rand = kPrng(3089);
    var n = size * size;
    var mapBytes = new Uint8Array(n * 4);
    var wb = getWorkBufs(n, false);
    var height = wb.height;
    var rough = wb.rough;
    var metal = wb.metal;
    var noiseLut = kNoiseLut(rand);

    var rowBias = new Float32Array(size);
    for (var ry = 0; ry < size; ry++) rowBias[ry] = (rand() - 0.5) * 0.16;

    var xSeam = new Float32Array(size);
    var xSin = new Float32Array(size);
    var xCos = new Float32Array(size);
    for (var x = 0; x < size; x++) {
      var xm = x & 255;
      xSeam[x] = (xm < 256 - xm ? xm : 256 - xm) < 2.0 ? 0.85 : 0.0;
      xSin[x] = Math.sin(x * 0.05);
      xCos[x] = Math.cos(x * 0.05);
    }

    for (var y = 0; y < size; y++) {
      var rb = rowBias[y];
      var ym = y & 255;
      var seamY = (ym < 256 - ym ? ym : 256 - ym) < 2.5 ? 1.0 : 0.0;
      var sinY = Math.sin(y * 0.65);
      var cosY = Math.cos(y * 0.65);
      var row = y * size;

      for (var xx = 0; xx < size; xx++) {
        var idx = row + xx;
        var groove = seamY > xSeam[xx] ? seamY : xSeam[xx];
        var nSample = noiseLut[(xx * 1973 + y * 9277 + (xx ^ y) * 26699) & 4095];
        var streak = (xSin[xx] * cosY + xCos[xx] * sinY) * 0.045 + nSample * 0.04;

        height[idx] = kClamp01(0.56 + rb + streak - groove * 0.34);
        rough[idx] = kClamp01(0.34 + rb * 0.28 + groove * 0.24);
        metal[idx] = kClamp01(0.82 - groove * 0.16);

        var base = 64 + rb * 32 + streak * 22 - groove * 22;
        var p = idx << 2;
        mapBytes[p] = kClampRange(base * 1.02, 16, 255);
        mapBytes[p + 1] = kClampRange(base, 16, 255);
        mapBytes[p + 2] = kClampRange(base * 0.99, 16, 255);
        mapBytes[p + 3] = 255;
      }
    }

    for (var by = 16; by < size; by += 256) {
      for (var bx = 24; bx < size; bx += 42) {
        kStampRivet(mapBytes, height, rough, metal, size, bx, by, 2.6, 152, false);
      }
    }

    kMinRough(rough, 0.22);
    return {
      mapBytes: mapBytes,
      normalBytes: buildNormalBytes(height, size, 2.3, false),
      roughBytes: buildGrayBytes(rough, size, auxSize),
      metalBytes: buildGrayBytes(metal, size, auxSize),
      size: size,
      auxSize: auxSize,
    };
  }

  function buildNozzle(size, auxSize) {
    var rand = kPrng(4093);
    var n = size * size;
    var mapBytes = new Uint8Array(n * 4);
    var wb = getWorkBufs(n, true);
    var height = wb.height;
    var rough = wb.rough;
    var metal = wb.metal;
    var emissiveFull = wb.emissive;
    var noiseLut = kNoiseLut(rand);

    var flutes = 36;
    var xRib = new Float32Array(size);
    for (var x = 0; x < size; x++) {
      var rawSin = Math.sin((x / size) * flutes * Math.PI * 2.0) * 0.5 + 0.5;
      xRib[x] = Math.pow(rawSin, 0.72);
    }

    for (var y = 0; y < size; y++) {
      var vFromTop = y / (size - 1);
      var hoopDist =
        Math.min(Math.abs(vFromTop - 0.22), Math.abs(vFromTop - 0.50), Math.abs(vFromTop - 0.78)) * size;
      var manifoldHoop = hoopDist < 9.0 ? 1.0 - hoopDist / 9.0 : 0.0;
      var hoopWeld = hoopDist >= 8.5 && hoopDist < 12.0 ? 1.0 : 0.0;
      var bronzeBand = Math.exp(-Math.pow((vFromTop - 0.36) / 0.18, 2));
      var blueTemper = kSmooth(0.46, 0.96, vFromTop);
      var innerThroatGlow = Math.pow(kClamp01((0.12 - vFromTop) / 0.12), 2.2);
      var rMul = 0.98 + bronzeBand * 0.36 - blueTemper * 0.22;
      var gMul = 1.0 + bronzeBand * 0.14 + blueTemper * 0.04;
      var bMul = 1.06 - bronzeBand * 0.16 + blueTemper * 0.44;
      var row = y * size;

      for (var xx = 0; xx < size; xx++) {
        var idx = row + xx;
        var rib = xRib[xx];
        var grain = noiseLut[(xx * 1973 + y * 9277 + (xx ^ y) * 26699) & 4095] * 0.036;

        height[idx] = kClamp01(0.24 + rib * 0.56 + manifoldHoop * 0.28 - hoopWeld * 0.18 + grain);
        var rv = kClamp01(0.24 + (1.0 - rib) * 0.24 + hoopWeld * 0.08 - manifoldHoop * 0.02);
        rough[idx] = rv < 0.22 ? 0.22 : rv;
        metal[idx] = kClamp01(0.86 + rib * 0.08);
        emissiveFull[idx] = innerThroatGlow * (0.55 + 0.45 * rib);

        var lum = 48 + rib * 38 + manifoldHoop * 28 - hoopWeld * 16;
        var p = idx << 2;
        mapBytes[p] = kClampRange(lum * rMul, 18, 255);
        mapBytes[p + 1] = kClampRange(lum * gMul, 18, 255);
        mapBytes[p + 2] = kClampRange(lum * bMul, 22, 255);
        mapBytes[p + 3] = 255;
      }
    }

    var emStep = Math.max(1, (size / auxSize) | 0);
    var emissiveBytes = new Uint8Array(auxSize * auxSize * 4);
    var ep = 0;
    for (var ey = 0; ey < auxSize; ey++) {
      var eRow = ey * emStep * size;
      for (var ex = 0; ex < auxSize; ex++) {
        var glow = emissiveFull[eRow + ex * emStep];
        emissiveBytes[ep] = kClampRange(glow * 120, 0, 255);
        emissiveBytes[ep + 1] = kClampRange(glow * 175, 0, 255);
        emissiveBytes[ep + 2] = kClampRange(glow * 245, 0, 255);
        emissiveBytes[ep + 3] = 255;
        ep += 4;
      }
    }

    kMinRough(rough, 0.22);
    return {
      mapBytes: mapBytes,
      bumpBytes: buildGrayBytes(height, size, auxSize),
      roughBytes: buildGrayBytes(rough, size, auxSize),
      metalBytes: buildGrayBytes(metal, size, auxSize),
      emissiveBytes: emissiveBytes,
      size: size,
      auxSize: auxSize,
    };
  }

  return {
    buildCarbon: buildCarbon,
    buildRaceway: buildRaceway,
    buildAftSkirt: buildAftSkirt,
    buildFairing: buildFairing,
    buildBooster: buildBooster,
    buildBoosterCone: buildBoosterCone,
    buildTitanium: buildTitanium,
    buildNozzle: buildNozzle,
    buildNormalBytes: buildNormalBytes,
    buildGrayBytes: buildGrayBytes,
  };
}

let cachedKernel = null;
function getPbrKernel() {
  if (!cachedKernel) cachedKernel = pbrPixelKernel();
  return cachedKernel;
}

/**
 * Computes a seamless OpenGL (+Y up) tangent-space normal map from a float height buffer [0..1].
 */
function createNormalFromHeight(THREE, heightBuf, size, strength = 2.6, repeat = [1, 1], clamp = false, maxAnisotropy = 16) {
  const normalBytes = getPbrKernel().buildNormalBytes(heightBuf, size, strength, clamp);
  return wrapDataTexture(THREE, normalBytes, size, size, { repeat, srgb: false, clamp, maxAnisotropy });
}

function createGrayscaleTexture(THREE, buf, size, repeat = [1, 1], clamp = false, maxAnisotropy = 16) {
  const grayBytes = getPbrKernel().buildGrayBytes(buf, size, size);
  return wrapDataTexture(THREE, grayBytes, size, size, { repeat, srgb: false, clamp, maxAnisotropy });
}

function buildPbrBundle(
  THREE,
  size,
  mapCanvas,
  heightBuf,
  roughBuf,
  metalBuf,
  { normalStrength = 2.6, repeat = [1, 1], clamp = false, maxAnisotropy = 16, includeBump = false } = {},
) {
  enforceMinRoughness(roughBuf, 0.22);
  const auxSize = Math.min(512, size);
  const k = getPbrKernel();
  const out = {
    map: wrapTexture(THREE, mapCanvas, { repeat, srgb: true, clamp, maxAnisotropy }),
    normalMap: wrapDataTexture(THREE, k.buildNormalBytes(heightBuf, size, normalStrength, clamp), size, size, {
      repeat,
      srgb: false,
      clamp,
      maxAnisotropy,
    }),
    roughnessMap: wrapDataTexture(THREE, k.buildGrayBytes(roughBuf, size, auxSize), auxSize, auxSize, {
      repeat,
      srgb: false,
      clamp,
      maxAnisotropy,
    }),
    metalnessMap: wrapDataTexture(THREE, k.buildGrayBytes(metalBuf, size, auxSize), auxSize, auxSize, {
      repeat,
      srgb: false,
      clamp,
      maxAnisotropy,
    }),
  };
  if (includeBump) {
    out.bumpMap = wrapDataTexture(THREE, k.buildGrayBytes(heightBuf, size, auxSize), auxSize, auxSize, {
      repeat,
      srgb: false,
      clamp,
      maxAnisotropy,
    });
  }
  return out;
}

function drawRacewayCanvasOverlay(ctx, size) {
  ctx.save();
  for (let l = 0; l < 6; l++) {
    const ly = size * 0.72 + l * 9;
    ctx.fillStyle = '#202328';
    ctx.fillRect(size * 0.28, ly, size * 0.44, 4);
    ctx.fillStyle = 'rgba(240, 243, 248, 0.55)';
    ctx.fillRect(size * 0.28, ly + 4, size * 0.44, 1.2);
  }

  for (const py of [size * 0.65, size * 0.91]) {
    ctx.fillStyle = '#2A2D32';
    ctx.beginPath();
    ctx.ellipse(size * 0.50, py, 145, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6A7078';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#15171A';
    ctx.beginPath();
    ctx.ellipse(size * 0.50, py, 78, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#F47B20';
  ctx.fillRect(size * 0.24, size * 0.08, size * 0.52, 3.5);
  ctx.fillRect(size * 0.24, size * 0.545, size * 0.52, 2.5);
  ctx.fillRect(size * 0.27, size * 0.875, 95, 4);

  ctx.save();
  ctx.translate(size * 0.50, size * 0.275);
  ctx.rotate(-Math.PI / 2);
  ctx.scale(0.46, 11.2);
  ctx.fillStyle = '#14161A';
  ctx.font = '700 44px "Barlow Condensed", "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SI-01 // HEAVY', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(size * 0.50, size * 0.825);
  ctx.rotate(-Math.PI / 2);
  ctx.scale(0.32, 7.6);
  ctx.fillStyle = '#25282E';
  ctx.font = '700 26px "Space Grotesk", "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LOX // AVIONICS', 0, 0);
  ctx.restore();
  ctx.restore();
}

function drawBoosterCanvasMarkings(ctx, size, serialText) {
  ctx.save();
  ctx.translate(size * 0.50, size * 0.235);
  ctx.scale(2.75, 1.0);
  ctx.fillStyle = '#202226';
  ctx.font = '700 24px "Barlow Condensed", "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SI-${serialText}`, 0, 0);

  ctx.fillStyle = '#F47B20';
  ctx.fillRect(-18, 16, 36, 3.5);
  ctx.fillStyle = '#383C42';
  ctx.font = '600 10px "Space Grotesk", "IBM Plex Sans", sans-serif';
  ctx.fillText('SRB // HEAVY', 0, 29);
  ctx.restore();
}

function hydrateDataPbrSet(THREE, bufSet, { repeat = [1, 1], clamp = false, maxAnisotropy = 16 } = {}) {
  const out = {
    map: wrapDataTexture(THREE, bufSet.mapBytes, bufSet.size, bufSet.size, {
      repeat,
      srgb: true,
      clamp,
      maxAnisotropy,
    }),
    roughnessMap: wrapDataTexture(THREE, bufSet.roughBytes, bufSet.auxSize, bufSet.auxSize, {
      repeat,
      srgb: false,
      clamp,
      maxAnisotropy,
    }),
    metalnessMap: wrapDataTexture(THREE, bufSet.metalBytes, bufSet.auxSize, bufSet.auxSize, {
      repeat,
      srgb: false,
      clamp,
      maxAnisotropy,
    }),
  };
  if (bufSet.normalBytes) {
    out.normalMap = wrapDataTexture(THREE, bufSet.normalBytes, bufSet.size, bufSet.size, {
      repeat,
      srgb: false,
      clamp,
      maxAnisotropy,
    });
  }
  if (bufSet.bumpBytes) {
    out.bumpMap = wrapDataTexture(THREE, bufSet.bumpBytes, bufSet.auxSize, bufSet.auxSize, {
      repeat,
      srgb: false,
      clamp,
      maxAnisotropy,
    });
  }
  if (bufSet.emissiveBytes) {
    out.emissiveMap = wrapDataTexture(THREE, bufSet.emissiveBytes, bufSet.auxSize, bufSet.auxSize, {
      repeat,
      srgb: true,
      clamp,
      maxAnisotropy,
    });
  }
  return out;
}

function hydrateCanvasOverlaySet(
  THREE,
  bufSet,
  drawOverlayFn,
  { repeat = [1, 1], clamp = false, maxAnisotropy = 16 } = {},
) {
  const size = bufSet.size;
  const { canvas: mapCanvas, ctx } = makeCanvas(size);
  const mapImg = ctx.createImageData(size, size);
  mapImg.data.set(bufSet.mapBytes);
  ctx.putImageData(mapImg, 0, 0);
  drawOverlayFn(ctx, size);

  const mapTex = wrapTexture(THREE, mapCanvas, { repeat, srgb: true, clamp, maxAnisotropy });
  const normalMap = wrapDataTexture(THREE, bufSet.normalBytes, size, size, {
    repeat,
    srgb: false,
    clamp,
    maxAnisotropy,
  });
  const roughnessMap = wrapDataTexture(THREE, bufSet.roughBytes, bufSet.auxSize, bufSet.auxSize, {
    repeat,
    srgb: false,
    clamp,
    maxAnisotropy,
  });
  const metalnessMap = wrapDataTexture(THREE, bufSet.metalBytes, bufSet.auxSize, bufSet.auxSize, {
    repeat,
    srgb: false,
    clamp,
    maxAnisotropy,
  });

  const refreshFont = () => {
    ctx.putImageData(mapImg, 0, 0);
    drawOverlayFn(ctx, size);
    mapTex.needsUpdate = true;
  };
  if (
    typeof document !== 'undefined' &&
    document.fonts &&
    document.fonts.status !== 'loaded' &&
    typeof document.fonts.ready?.then === 'function'
  ) {
    document.fonts.ready.then(refreshFont);
  }
  return { map: mapTex, normalMap, roughnessMap, metalnessMap, refreshFont };
}

/**
 * 1. Central Core Stage Matte Carbon-Graphite + Orthogrid Stringers + Panel AO + Micro-Rivets + Soot (1024x1024)
 */
export function createMatteCarbonPBR(THREE, size = 1024, maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  return hydrateDataPbrSet(THREE, getPbrKernel().buildCarbon(size, auxSize), {
    repeat: [1, 1],
    clamp: false,
    maxAnisotropy,
  });
}

/**
 * 1B. Front Vertical Light-Silver Aluminum Engineering Raceway (LOX/Telemetry Spine, 1024x1024)
 */
export function createCoreRacewayPBR(THREE, size = 1024, maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  return hydrateCanvasOverlaySet(
    THREE,
    getPbrKernel().buildRaceway(size, auxSize),
    drawRacewayCanvasOverlay,
    { repeat: [1, 1], clamp: true, maxAnisotropy },
  );
}

/**
 * 1C. Core Aft Thrust Skirt / Boat-Tail Collar (y = 0.38 .. 0.90, 1024x1024)
 */
export function createAftSkirtPBR(THREE, size = 512, maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  return hydrateDataPbrSet(THREE, getPbrKernel().buildAftSkirt(size, auxSize), {
    repeat: [1, 1],
    clamp: false,
    maxAnisotropy,
  });
}

/**
 * 2. Smooth Matte-Ceramic Aerospace White Composite (ZERO bricks / 0 staggered tiles, 1024x1024)
 */
export function createCeramicTilePBR(THREE, size = 1024, maxAnisotropy = 16) {
  const rand = createPrng(2049);
  const { canvas: mapCanvas, ctx: mapCtx } = makeCanvas(size);
  const mapImg = mapCtx.createImageData(size, size);
  const mapData = mapImg.data;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);
  const metal = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const vNorm = y / size;
    const microBand = Math.sin(vNorm * Math.PI * 4.0) * 0.012;
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const uNorm = x / size;
      const splitDist = Math.min(Math.abs(uNorm - 0.25), Math.abs(uNorm - 0.75));
      const clamshellHairline = splitDist < 0.003 ? (1.0 - splitDist / 0.003) * 0.24 : 0.0;
      const fineGrain = (rand() - 0.5) * 0.022;

      height[idx] = clamp01(0.55 + microBand - clamshellHairline + fineGrain);
      rough[idx] = clamp01(0.52 + clamshellHairline * 0.18 + fineGrain * 0.4);
      metal[idx] = 0.06;

      const base = 236 + microBand * 8 - clamshellHairline * 32 + fineGrain * 16;
      const p = idx * 4;
      mapData[p] = Math.min(255, Math.max(185, Math.round(base * 0.995)));
      mapData[p + 1] = Math.min(255, Math.max(185, Math.round(base * 0.992)));
      mapData[p + 2] = Math.min(255, Math.max(185, Math.round(base * 0.980)));
      mapData[p + 3] = 255;
    }
  }
  mapCtx.putImageData(mapImg, 0, 0);
  return buildPbrBundle(THREE, size, mapCanvas, height, rough, metal, { normalStrength: 1.1, repeat: [1, 1], maxAnisotropy });
}

/**
 * 2B. Payload Fairing Composite with Two Crisp #F47B20 Bands + Top Ring + Clamshell Seams + Vent Ports (1024x1024, ZERO bricks!)
 * Maps cleanly to y = 5.25 (vUp = 0) .. 8.40 (vUp = 1) with phiStart = PI (u = 0.5 is front +Z).
 */
export function createFairingCompositePBR(THREE, size = 1024, maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  return hydrateDataPbrSet(THREE, getPbrKernel().buildFairing(size, auxSize), {
    repeat: [1, 1],
    clamp: false,
    maxAnisotropy,
  });
}

/**
 * 2C. Side Strap-On Booster Segmented Aluminum-White Skin + Dark Field-Joint Rings + Markings (1024x1024)
 */
export function createBoosterPBR(THREE, size = 1024, serialText = '01', maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  return hydrateCanvasOverlaySet(
    THREE,
    getPbrKernel().buildBooster(size, auxSize),
    (ctx, s) => drawBoosterCanvasMarkings(ctx, s, serialText),
    { repeat: [1, 1], clamp: false, maxAnisotropy },
  );
}

/**
 * 2D. Booster Satin-Matte Nose Cone with Riveted Collar Ring (1024x1024)
 */
export function createBoosterConePBR(THREE, size = 512, maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  return hydrateDataPbrSet(THREE, getPbrKernel().buildBoosterCone(size, auxSize), {
    repeat: [1, 1],
    clamp: false,
    maxAnisotropy,
  });
}

/**
 * 3. Brushed Titanium / Dark Anodized Aluminum for Interstage Flanges, Struts & Tower Steel (512x512)
 */
export function createBrushedTitaniumPBR(THREE, size = 512, maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  return hydrateDataPbrSet(THREE, getPbrKernel().buildTitanium(size, auxSize), {
    repeat: [2, 1],
    clamp: false,
    maxAnisotropy,
  });
}

/**
 * 4. Ribbed Regenerative Inconel Engine Bell Alloy + Heat Oxidation Gradient (512x512)
 */
export function createNozzleAlloyPBR(THREE, size = 512, maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  return hydrateDataPbrSet(THREE, getPbrKernel().buildNozzle(size, auxSize), {
    repeat: [2, 1],
    clamp: false,
    maxAnisotropy,
  });
}

/**
 * 5. Reinforced Angular Architectural Concrete Launchpad Deck & Flame Trench Scorch
 */
export function createLaunchpadConcretePBR(THREE, size = 512, maxAnisotropy = 16) {
  const rand = createPrng(5119);
  const { canvas: mapCanvas, ctx: mapCtx } = makeCanvas(size);
  const mapImg = mapCtx.createImageData(size, size);
  const mapData = mapImg.data;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  const half = size * 0.5;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const boxDist = Math.max(Math.abs(dx), Math.abs(dy));

      const agg = (rand() - 0.5) * 0.14 + Math.sin(x * 0.17) * Math.cos(y * 0.13) * 0.05;
      const gx = Math.min(x % 64, 64 - (x % 64));
      const gy = Math.min(y % 64, 64 - (y % 64));
      const joint = Math.min(gx, gy) < 2.2 ? 1.0 - Math.min(gx, gy) / 2.2 : 0.0;

      const scorch = Math.exp(-boxDist * boxDist * 7.5) * 0.52;
      height[idx] = Math.max(0, Math.min(1, 0.58 + agg - joint * 0.36));
      rough[idx] = Math.min(0.96, Math.max(0.58, 0.78 + agg * 0.38 + scorch * 0.14));

      const base = 112 + agg * 32 - joint * 24 - scorch * 56;
      const p = idx * 4;
      mapData[p] = Math.min(255, Math.max(20, Math.round(base * 1.03)));
      mapData[p + 1] = Math.min(255, Math.max(20, Math.round(base * 1.0)));
      mapData[p + 2] = Math.min(255, Math.max(20, Math.round(base * 0.96)));
      mapData[p + 3] = 255;
    }
  }
  mapCtx.putImageData(mapImg, 0, 0);

  mapCtx.save();
  mapCtx.strokeStyle = 'rgba(244, 123, 32, 0.78)';
  mapCtx.lineWidth = 4;
  mapCtx.setLineDash([14, 10]);
  const pitMargin = size * 0.31;
  mapCtx.strokeRect(pitMargin, pitMargin, size - pitMargin * 2, size - pitMargin * 2);
  mapCtx.restore();

  return {
    map: wrapTexture(THREE, mapCanvas, { clamp: true, srgb: true, maxAnisotropy }),
    normalMap: createNormalFromHeight(THREE, height, size, 2.2, [1, 1], true, maxAnisotropy),
    roughnessMap: createGrayscaleTexture(THREE, rough, size, [1, 1], true, maxAnisotropy),
  };
}

/**
 * 6. High-Resolution (1024x1024) Mission Emblem Texture (SI-01 // CREW)
 */
export function createMissionEmblemPBR(THREE, size = 1024, maxAnisotropy = 16) {
  const auxSize = Math.min(512, size);
  const { canvas: mapCanvas, ctx } = makeCanvas(size);
  const { canvas: normSrcCanvas, ctx: normSrcCtx } = makeCanvas(auxSize);
  const { canvas: roughCanvas, ctx: roughCtx } = makeCanvas(auxSize);
  const scale = size / 256;
  const auxScale = auxSize / 256;

  const drawEmblemAlbedo = () => {
    ctx.save();
    ctx.clearRect(0, 0, size, size);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#2B2A29';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.75;
    for (let g = 8; g < 256; g += 8) {
      ctx.beginPath();
      ctx.moveTo(g, 10);
      ctx.lineTo(g, 246);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, g);
      ctx.lineTo(246, g);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(29, 29, 27, 0.68)';
    ctx.fillRect(22, 22, 212, 212);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(22, 22, 212, 212);

    const rad = ctx.createRadialGradient(128, 108, 4, 128, 108, 78);
    rad.addColorStop(0, 'rgba(244, 123, 32, 0.22)');
    rad.addColorStop(0.7, 'rgba(43, 42, 41, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(128, 108, 78, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#F47B20';
    ctx.lineWidth = 4.2;
    ctx.strokeRect(10, 10, 236, 236);

    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(128, 4); ctx.lineTo(128, 18);
    ctx.moveTo(128, 238); ctx.lineTo(128, 252);
    ctx.moveTo(4, 128); ctx.lineTo(18, 128);
    ctx.moveTo(238, 128); ctx.lineTo(252, 128);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 1;
    for (const v of [64, 96, 160, 192]) {
      ctx.beginPath();
      ctx.moveTo(v, 18); ctx.lineTo(v, 24);
      ctx.moveTo(18, v); ctx.lineTo(24, v);
      ctx.moveTo(232, v); ctx.lineTo(238, v);
      ctx.stroke();
    }

    for (const [rx, ry] of [[32, 32], [224, 32], [32, 224], [224, 224]]) {
      ctx.fillStyle = '#1D1D1B';
      ctx.beginPath();
      ctx.arc(rx, ry, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F47B20';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(128, 108, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#F47B20';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(128, 108, 72, Math.PI, Math.PI * 1.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 108, 72, -Math.PI * 0.28, 0);
    ctx.stroke();

    ctx.save();
    ctx.translate(75.58, 36.5);
    ctx.scale(1.6, 1.6);

    const bodyPath = new Path2D(MASCOT_PATHS.body);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = '#F5F5F2';
    ctx.stroke(bodyPath);

    ctx.fillStyle = '#1D1D1B';
    ctx.fill(bodyPath, 'evenodd');

    ctx.fillStyle = '#F5F5F5';
    ctx.fill(new Path2D(MASCOT_PATHS.sclera));

    ctx.fillStyle = '#1D1D1B';
    ctx.fill(new Path2D(MASCOT_PATHS.pupil));

    ctx.fillStyle = '#FDFDFD';
    ctx.fill(new Path2D(MASCOT_PATHS.glint));

    ctx.fillStyle = '#1D1D1B';
    ctx.fill(new Path2D(MASCOT_PATHS.mouth));

    ctx.fillStyle = '#FFFFFF';
    ctx.fill(new Path2D(MASCOT_PATHS.toothL));
    ctx.fill(new Path2D(MASCOT_PATHS.toothM));
    ctx.fill(new Path2D(MASCOT_PATHS.toothR));
    ctx.restore();

    ctx.fillStyle = '#181816';
    ctx.fillRect(34, 196, 188, 30);
    ctx.strokeStyle = '#F47B20';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 196, 188, 30);

    ctx.beginPath();
    ctx.moveTo(42, 211); ctx.lineTo(48, 211);
    ctx.moveTo(208, 211); ctx.lineTo(214, 211);
    ctx.stroke();

    ctx.fillStyle = '#FEAD55';
    ctx.font = '700 14px "Space Grotesk", "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SI-01 // CREW', 128, 211.5);

    ctx.restore();
  };

  drawEmblemAlbedo();

  normSrcCtx.save();
  normSrcCtx.scale(auxScale, auxScale);
  normSrcCtx.fillStyle = 'rgb(110, 110, 110)';
  normSrcCtx.fillRect(0, 0, 256, 256);
  normSrcCtx.fillStyle = 'rgb(88, 88, 88)';
  normSrcCtx.fillRect(22, 22, 212, 212);
  normSrcCtx.strokeStyle = 'rgb(210, 210, 210)';
  normSrcCtx.lineWidth = 5;
  normSrcCtx.strokeRect(10, 10, 236, 236);
  normSrcCtx.save();
  normSrcCtx.translate(75.58, 36.5);
  normSrcCtx.scale(1.6, 1.6);
  const bodyNorm = new Path2D(MASCOT_PATHS.body);
  normSrcCtx.lineJoin = 'round';
  normSrcCtx.lineCap = 'round';
  normSrcCtx.lineWidth = 3.4;
  normSrcCtx.strokeStyle = 'rgb(215, 215, 215)';
  normSrcCtx.stroke(bodyNorm);
  normSrcCtx.fillStyle = 'rgb(200, 200, 200)';
  normSrcCtx.fill(bodyNorm, 'evenodd');
  normSrcCtx.restore();
  normSrcCtx.fillStyle = 'rgb(165, 165, 165)';
  normSrcCtx.fillRect(34, 196, 188, 30);
  normSrcCtx.restore();

  const normData = normSrcCtx.getImageData(0, 0, auxSize, auxSize).data;
  const emblemHeight = new Float32Array(auxSize * auxSize);
  const inv255 = 1.0 / 255.0;
  for (let i = 0; i < auxSize * auxSize; i++) {
    emblemHeight[i] = normData[i << 2] * inv255;
  }

  roughCtx.save();
  roughCtx.scale(auxScale, auxScale);
  roughCtx.fillStyle = 'rgb(168, 168, 168)';
  roughCtx.fillRect(0, 0, 256, 256);
  roughCtx.fillStyle = 'rgb(192, 192, 192)';
  roughCtx.fillRect(22, 22, 212, 212);
  roughCtx.strokeStyle = 'rgb(96, 96, 96)';
  roughCtx.lineWidth = 4.5;
  roughCtx.strokeRect(10, 10, 236, 236);
  roughCtx.save();
  roughCtx.translate(75.58, 36.5);
  roughCtx.scale(1.6, 1.6);
  const bodyRough = new Path2D(MASCOT_PATHS.body);
  roughCtx.lineJoin = 'round';
  roughCtx.lineCap = 'round';
  roughCtx.lineWidth = 3.4;
  roughCtx.strokeStyle = 'rgb(92, 92, 92)';
  roughCtx.stroke(bodyRough);
  roughCtx.fillStyle = 'rgb(112, 112, 112)';
  roughCtx.fill(bodyRough, 'evenodd');
  roughCtx.restore();
  roughCtx.restore();

  const mapTex = wrapTexture(THREE, mapCanvas, { clamp: true, srgb: true, maxAnisotropy });
  const normalMap = createNormalFromHeight(THREE, emblemHeight, auxSize, 2.2, [1, 1], true, maxAnisotropy);
  const roughnessMap = wrapTexture(THREE, roughCanvas, { clamp: true, srgb: false, maxAnisotropy });

  const refreshFont = () => {
    drawEmblemAlbedo();
    mapTex.needsUpdate = true;
  };

  if (
    typeof document !== 'undefined' &&
    document.fonts &&
    document.fonts.status !== 'loaded' &&
    typeof document.fonts.ready?.then === 'function'
  ) {
    document.fonts.ready.then(() => {
      refreshFont();
    });
  }

  return { map: mapTex, normalMap, roughnessMap, refreshFont };
}

const PBR_SLOTS = ['map', 'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'];

function collectBundleTextures(out, set) {
  if (!set) return;
  for (let i = 0; i < PBR_SLOTS.length; i++) {
    const tex = set[PBR_SLOTS[i]];
    if (tex) out.push(tex);
  }
}

function attachLazyUnusedSets(bundle, THREE, maxAniso, allTex) {
  let cachedCeramic = null;
  let cachedConcrete = null;
  Object.defineProperties(bundle, {
    ceramic: {
      enumerable: true,
      get: () => {
        if (!cachedCeramic) {
          cachedCeramic = createCeramicTilePBR(THREE, 1024, maxAniso);
          collectBundleTextures(allTex, cachedCeramic);
        }
        return cachedCeramic;
      },
    },
    concrete: {
      enumerable: true,
      get: () => {
        if (!cachedConcrete) {
          cachedConcrete = createLaunchpadConcretePBR(THREE, 512, maxAniso);
          collectBundleTextures(allTex, cachedConcrete);
        }
        return cachedConcrete;
      },
    },
  });
}

function createAsyncTextureBundle(THREE, maxAniso, onReady) {
  let disposed = false;
  let worker = null;
  let blobUrl = null;
  let fallbackTimer = null;
  let resolveReady = null;
  const readyPromise = new Promise((resolve) => {
    resolveReady = resolve;
  });

  const placeholderLookup = new Map();
  const placeholderTextures = [];
  const realTextures = [];

  const makePlaceholderSet = (key, slots) => {
    const set = {};
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const tex = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
      tex.needsUpdate = true;
      set[slot] = tex;
      placeholderTextures.push(tex);
      placeholderLookup.set(tex, { key, slot });
    }
    return set;
  };

  const bundle = {
    carbon: makePlaceholderSet('carbon', ['map', 'normalMap', 'roughnessMap', 'metalnessMap']),
    raceway: {
      ...makePlaceholderSet('raceway', ['map', 'normalMap', 'roughnessMap', 'metalnessMap']),
      refreshFont: () => {},
    },
    aftSkirt: makePlaceholderSet('aftSkirt', ['map', 'normalMap', 'roughnessMap', 'metalnessMap']),
    fairing: makePlaceholderSet('fairing', ['map', 'normalMap', 'roughnessMap', 'metalnessMap']),
    booster: {
      ...makePlaceholderSet('booster', ['map', 'normalMap', 'roughnessMap', 'metalnessMap']),
      refreshFont: () => {},
    },
    boosterCone: makePlaceholderSet('boosterCone', ['map', 'normalMap', 'roughnessMap', 'metalnessMap']),
    titanium: makePlaceholderSet('titanium', ['map', 'normalMap', 'roughnessMap', 'metalnessMap']),
    nozzle: makePlaceholderSet('nozzle', ['map', 'bumpMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']),
    missionPatch: {
      ...makePlaceholderSet('missionPatch', ['map', 'normalMap', 'roughnessMap']),
      refreshFont: () => {},
    },
    isReady: false,
    readyPromise,
    applyToObject: (root) => {
      if (!root || !bundle.isReady) return;
      const updateMaterial = (mat) => {
        if (!mat) return;
        let touched = false;
        for (let i = 0; i < PBR_SLOTS.length; i++) {
          const slot = PBR_SLOTS[i];
          const cur = mat[slot];
          if (!cur) continue;
          const meta = placeholderLookup.get(cur);
          if (meta) {
            const realSet = bundle[meta.key];
            if (realSet && realSet[meta.slot]) {
              mat[slot] = realSet[meta.slot];
              touched = true;
            }
          }
        }
        if (touched) mat.needsUpdate = true;
      };
      root.traverse((obj) => {
        const mat = obj?.material;
        if (!mat) return;
        if (Array.isArray(mat)) {
          for (let i = 0; i < mat.length; i++) updateMaterial(mat[i]);
        } else {
          updateMaterial(mat);
        }
      });
    },
    dispose: () => {
      disposed = true;
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (worker) {
        worker.terminate();
        worker = null;
      }
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
      for (let i = 0; i < placeholderTextures.length; i++) {
        placeholderTextures[i]?.dispose();
      }
      for (let i = 0; i < realTextures.length; i++) {
        realTextures[i]?.dispose();
      }
    },
  };

  attachLazyUnusedSets(bundle, THREE, maxAniso, realTextures);

  const cleanupWorker = () => {
    if (worker) {
      worker.terminate();
      worker = null;
    }
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      blobUrl = null;
    }
  };

  const finalizeWithBuffers = (payload) => {
    if (disposed) return;
    const toBufSet = (raw) => ({
      mapBytes: new Uint8Array(raw.mapBytes),
      normalBytes: raw.normalBytes ? new Uint8Array(raw.normalBytes) : undefined,
      bumpBytes: raw.bumpBytes ? new Uint8Array(raw.bumpBytes) : undefined,
      roughBytes: new Uint8Array(raw.roughBytes),
      metalBytes: new Uint8Array(raw.metalBytes),
      emissiveBytes: raw.emissiveBytes ? new Uint8Array(raw.emissiveBytes) : undefined,
      size: raw.size,
      auxSize: raw.auxSize,
    });

    bundle.carbon = hydrateDataPbrSet(THREE, toBufSet(payload.carbon), {
      repeat: [1, 1],
      clamp: false,
      maxAnisotropy: maxAniso,
    });
    bundle.raceway = hydrateCanvasOverlaySet(THREE, toBufSet(payload.raceway), drawRacewayCanvasOverlay, {
      repeat: [1, 1],
      clamp: true,
      maxAnisotropy: maxAniso,
    });
    bundle.aftSkirt = hydrateDataPbrSet(THREE, toBufSet(payload.aftSkirt), {
      repeat: [1, 1],
      clamp: false,
      maxAnisotropy: maxAniso,
    });
    bundle.fairing = hydrateDataPbrSet(THREE, toBufSet(payload.fairing), {
      repeat: [1, 1],
      clamp: false,
      maxAnisotropy: maxAniso,
    });
    bundle.booster = hydrateCanvasOverlaySet(
      THREE,
      toBufSet(payload.booster),
      (ctx, s) => drawBoosterCanvasMarkings(ctx, s, '01'),
      { repeat: [1, 1], clamp: false, maxAnisotropy: maxAniso },
    );
    bundle.boosterCone = hydrateDataPbrSet(THREE, toBufSet(payload.boosterCone), {
      repeat: [1, 1],
      clamp: false,
      maxAnisotropy: maxAniso,
    });
    bundle.titanium = hydrateDataPbrSet(THREE, toBufSet(payload.titanium), {
      repeat: [2, 1],
      clamp: false,
      maxAnisotropy: maxAniso,
    });
    bundle.nozzle = hydrateDataPbrSet(THREE, toBufSet(payload.nozzle), {
      repeat: [2, 1],
      clamp: false,
      maxAnisotropy: maxAniso,
    });
    bundle.missionPatch = createMissionEmblemPBR(THREE, 1024, maxAniso);

    for (const s of [
      bundle.carbon,
      bundle.raceway,
      bundle.aftSkirt,
      bundle.fairing,
      bundle.booster,
      bundle.boosterCone,
      bundle.titanium,
      bundle.nozzle,
      bundle.missionPatch,
    ]) {
      collectBundleTextures(realTextures, s);
    }

    bundle.isReady = true;
    resolveReady?.(bundle);
    if (typeof onReady === 'function') {
      onReady(bundle);
    }
    for (let i = 0; i < placeholderTextures.length; i++) {
      placeholderTextures[i]?.dispose();
    }
    placeholderTextures.length = 0;
  };

  const runTimeSlicedFallback = () => {
    if (disposed) return;
    const k = getPbrKernel();
    const tasks = [
      ['carbon', () => k.buildCarbon(1024, 512)],
      ['raceway', () => k.buildRaceway(1024, 512)],
      ['aftSkirt', () => k.buildAftSkirt(512, 512)],
      ['fairing', () => k.buildFairing(1024, 512)],
      ['booster', () => k.buildBooster(1024, 512)],
      ['boosterCone', () => k.buildBoosterCone(512, 512)],
      ['titanium', () => k.buildTitanium(512, 512)],
      ['nozzle', () => k.buildNozzle(512, 512)],
    ];
    const results = {};
    let cursor = 0;
    const step = () => {
      fallbackTimer = null;
      if (disposed) return;
      if (cursor < tasks.length) {
        const [name, fn] = tasks[cursor++];
        const res = fn();
        results[name] = {
          mapBytes: res.mapBytes.buffer,
          normalBytes: res.normalBytes ? res.normalBytes.buffer : null,
          bumpBytes: res.bumpBytes ? res.bumpBytes.buffer : null,
          roughBytes: res.roughBytes.buffer,
          metalBytes: res.metalBytes.buffer,
          emissiveBytes: res.emissiveBytes ? res.emissiveBytes.buffer : null,
          size: res.size,
          auxSize: res.auxSize,
        };
        fallbackTimer = setTimeout(step, 0);
        return;
      }
      finalizeWithBuffers(results);
    };
    fallbackTimer = setTimeout(step, 0);
  };

  let startedWorker = false;
  if (
    typeof Worker !== 'undefined' &&
    typeof Blob !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function'
  ) {
    try {
      const workerSource = [
        'var _k = (',
        pbrPixelKernel.toString(),
        ')();',
        'function pack(res, xfer) {',
        '  var o = { size: res.size, auxSize: res.auxSize, mapBytes: res.mapBytes.buffer, roughBytes: res.roughBytes.buffer, metalBytes: res.metalBytes.buffer };',
        '  xfer.push(o.mapBytes, o.roughBytes, o.metalBytes);',
        '  if (res.normalBytes) { o.normalBytes = res.normalBytes.buffer; xfer.push(o.normalBytes); }',
        '  if (res.bumpBytes) { o.bumpBytes = res.bumpBytes.buffer; xfer.push(o.bumpBytes); }',
        '  if (res.emissiveBytes) { o.emissiveBytes = res.emissiveBytes.buffer; xfer.push(o.emissiveBytes); }',
        '  return o;',
        '}',
        'self.onmessage = function() {',
        '  var xfer = [];',
        '  var out = {',
        '    carbon: pack(_k.buildCarbon(1024, 512), xfer),',
        '    raceway: pack(_k.buildRaceway(1024, 512), xfer),',
        '    aftSkirt: pack(_k.buildAftSkirt(512, 512), xfer),',
        '    fairing: pack(_k.buildFairing(1024, 512), xfer),',
        '    booster: pack(_k.buildBooster(1024, 512), xfer),',
        '    boosterCone: pack(_k.buildBoosterCone(512, 512), xfer),',
        '    titanium: pack(_k.buildTitanium(512, 512), xfer),',
        '    nozzle: pack(_k.buildNozzle(512, 512), xfer)',
        '  };',
        '  self.postMessage(out, xfer);',
        '};',
      ].join('\n');
      const blob = new Blob([workerSource], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
      worker.onmessage = (event) => {
        cleanupWorker();
        if (disposed || !event?.data) return;
        finalizeWithBuffers(event.data);
      };
      worker.onerror = () => {
        cleanupWorker();
        runTimeSlicedFallback();
      };
      worker.postMessage(null);
      startedWorker = true;
    } catch {
      cleanupWorker();
    }
  }

  if (!startedWorker) {
    runTimeSlicedFallback();
  }

  return bundle;
}

/**
 * Builds and returns all PBR texture sets plus a single dispose() cleanup function.
 * Pass `{ async: true, onReady }` to offload 1024x1024 synthesis to an Inline Web Worker (0 ms main-thread freeze).
 */
export function createTextureBundle(THREE, options = {}) {
  const rawAniso = typeof options === 'number' ? options : options?.maxAnisotropy;
  const maxAniso = Math.min(16, Math.max(1, Number.isFinite(rawAniso) ? rawAniso : 16));

  if (typeof document === 'undefined') {
    const fallbackData = new Uint8Array([128, 128, 128, 255]);
    const fallbackTex = new THREE.DataTexture(fallbackData, 1, 1);
    fallbackTex.needsUpdate = true;
    const stub = {
      map: fallbackTex,
      normalMap: fallbackTex,
      bumpMap: fallbackTex,
      roughnessMap: fallbackTex,
      metalnessMap: fallbackTex,
    };
    return {
      carbon: stub,
      raceway: { ...stub, refreshFont: () => {} },
      aftSkirt: stub,
      ceramic: stub,
      fairing: stub,
      booster: { ...stub, refreshFont: () => {} },
      boosterCone: stub,
      titanium: stub,
      nozzle: { ...stub, emissiveMap: fallbackTex },
      concrete: stub,
      missionPatch: { ...stub, refreshFont: () => {} },
      isReady: true,
      readyPromise: Promise.resolve(null),
      applyToObject: () => {},
      dispose: () => fallbackTex.dispose(),
    };
  }

  if (typeof options === 'object' && options?.async) {
    return createAsyncTextureBundle(THREE, maxAniso, options.onReady);
  }

  const carbon = createMatteCarbonPBR(THREE, 1024, maxAniso);
  const raceway = createCoreRacewayPBR(THREE, 1024, maxAniso);
  const aftSkirt = createAftSkirtPBR(THREE, 512, maxAniso);
  const fairing = createFairingCompositePBR(THREE, 1024, maxAniso);
  const booster = createBoosterPBR(THREE, 1024, '01', maxAniso);
  const boosterCone = createBoosterConePBR(THREE, 512, maxAniso);
  const titanium = createBrushedTitaniumPBR(THREE, 512, maxAniso);
  const nozzle = createNozzleAlloyPBR(THREE, 512, maxAniso);
  const missionPatch = createMissionEmblemPBR(THREE, 1024, maxAniso);

  const allTex = [];
  for (const s of [carbon, raceway, aftSkirt, fairing, booster, boosterCone, titanium, nozzle, missionPatch]) {
    collectBundleTextures(allTex, s);
  }
  for (let i = 0; i < allTex.length; i++) {
    const tex = allTex[i];
    tex.anisotropy = maxAniso;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
  }

  const bundle = {
    carbon,
    raceway,
    aftSkirt,
    fairing,
    booster,
    boosterCone,
    titanium,
    nozzle,
    missionPatch,
    isReady: true,
    readyPromise: null,
    applyToObject: () => {},
    dispose: () => {
      for (let i = 0; i < allTex.length; i++) {
        allTex[i]?.dispose();
      }
    },
  };
  bundle.readyPromise = Promise.resolve(bundle);
  attachLazyUnusedSets(bundle, THREE, maxAniso, allTex);
  return bundle;
}
