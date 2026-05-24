-- Chats table
create table chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table chats enable row level security;

-- RLS Policy: Users can only see their own chats
create policy "Users can view their own chats"
  on chats for select
  using (auth.uid() = user_id);

-- RLS Policy: Users can insert their own chats
create policy "Users can insert their own chats"
  on chats for insert
  with check (auth.uid() = user_id);

-- RLS Policy: Users can update their own chats
create policy "Users can update their own chats"
  on chats for update
  using (auth.uid() = user_id);

-- RLS Policy: Users can delete their own chats
create policy "Users can delete their own chats"
  on chats for delete
  using (auth.uid() = user_id);

-- Messages table
create table messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references chats on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users not null
);

-- Enable RLS
alter table messages enable row level security;

-- RLS Policy: Users can view messages in their chats
create policy "Users can view messages in their chats"
  on messages for select
  using (
    chat_id in (
      select id from chats where user_id = auth.uid()
    )
  );

-- RLS Policy: Users can insert messages in their chats
create policy "Users can insert messages in their chats"
  on messages for insert
  with check (
    chat_id in (
      select id from chats where user_id = auth.uid()
    )
  );

-- Create index for faster queries
create index idx_messages_chat_id on messages(chat_id);
create index idx_chats_user_id on chats(user_id);