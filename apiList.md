# DevTinder APIs

authRouter

- POST/signup
- POST/signin
- POST/logout

profileRouter

- GET/profile/view
- PATCH/profile/edit
- PATCH/profile/password

connectionRequestRouter

- POST/request/send/:status/:toUserId

  # Status contain ignored or interested

- POST/request/receive/accept/:requestId
- POST/request/receive/reject/:requestId

userRouter

- GET/user/connections
- GET/user/requests/receive
- GET/user/feed - Gets you the profile of other users
